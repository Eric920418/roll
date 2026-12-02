"""Refresh public company size observations from the Workforce Development Agency."""
import json
import os
import re
import subprocess
import sys
from urllib.parse import urljoin
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from html import unescape
from urllib.parse import parse_qs, urlencode, urlsplit

FEED = "https://free.taiwanjobs.gov.tw/webservice_taipei/Webservice.ashx"
PROFILE = "https://job.taiwanjobs.gov.tw/Internet/jobwanted/company_desc2.aspx?EMPLOYER_ID="
PRODUCT = re.compile(r"SaaS|軟體即服務|訂閱制|雲端軟體|雲端(?:平台|系統)|企業(?:軟體|智慧平台)|自有軟體", re.I)
SOFTWARE = re.compile(r"軟體|資訊系統|雲端|ERP|CRM|企業平台|管理系統|數位平台|software", re.I)
TRADE = re.compile(r"B2B|企業客戶|企業用戶|企業服務|商家|商戶|零售業|製造業", re.I)


def read(url):
    # Only call fixed agency hosts. A denial fails the refresh, leaving the old TTL intact.
    for attempt in range(2):
        response = subprocess.run(["curl", "--silent", "--show-error", "--max-time", "45",
                                   "--write-out", "\n%{http_code}\t%{redirect_url}", url], capture_output=True)
        if response.returncode not in (7, 28, 35, 52, 56) or attempt:
            response.check_returncode()
            break
    body, status = response.stdout.rsplit(b"\n", 1)
    code, target = status.split(b"\t", 1)
    if code in (b"301", b"302"):
        location = urlsplit(urljoin(url, target.decode()))
        if location.hostname == "job.taiwanjobs.gov.tw" and ("error" in location.path.lower() or location.path.lower() == "/internet/index/index.aspx"):
            return ""
        raise RuntimeError(f"Agency redirect on {url} to {location.hostname}{location.path}")
    if code == b"404":
        return ""
    if code != b"200":
        raise RuntimeError(f"TaiwanJobs {urlsplit(url).hostname} HTTP {code.decode()}")
    return body.decode("utf-8-sig")


def text(fragment):
    return " ".join(unescape(re.sub(r"<[^>]+>", " ", fragment)).split())


def score(description):
    return 6 * bool(PRODUCT.search(description)) + 2 * bool(SOFTWARE.search(description)) + bool(TRADE.search(description))


def discover(xml, employers):
    if "<Data>" not in xml:
        if not re.search(r"<DataList\b", xml, re.I):
            raise ValueError("Unexpected vacancy feed format")
        return
    for row in re.findall(r"<Data>(.*?)</Data>", xml, re.S):
        fields = dict(re.findall(r"<(\w+)（[^>]+><!\[CDATA\[(.*?)\]\]>", row, re.S))
        link = urlsplit(fields.get("URL_QUERY", ""))
        employer_id = parse_qs(link.query).get("EMPLOYER_ID", [""])[0]
        detail = fields.get("JOB_DETAIL", "") + " " + fields.get("OCCU_DESC", "")
        relevance = score(detail) + 4 * (fields.get("CJOB1_COUNT") == "08")
        if link.hostname != "job.taiwanjobs.gov.tw" or not re.fullmatch(r"[0-9]+", employer_id):
            continue
        if not (fields.get("CJOB1_COUNT") == "08" or relevance >= 2):
            continue
        name = fields.get("COMPNAME", "").strip()
        if name and relevance >= employers.get(employer_id, ("", -1))[1]:
            employers[employer_id] = (name, relevance)


def observe(item):
    employer_id, (name, discovery_score) = item
    url = PROFILE + employer_id
    try:
        html = read(url)
    except subprocess.CalledProcessError as error:
        if error.returncode not in (7, 28, 35, 52, 56):
            raise
        print(f"Skipped unavailable employer {employer_id} after retry (curl {error.returncode})", flush=True)
        return None
    fields = {text(k): v for k, v in re.findall(r"<dt\b[^>]*>(.*?)</dt>\s*<dd\b[^>]*>(.*?)</dd>", html, re.S | re.I)}
    size = text(fields.get("員工數", ""))
    website = re.search(r'href="(https?://[^"]+)"', fields.get("公司網址", ""), re.I)
    if not re.fullmatch(r"[1-9][\d,]*\s*人", size) or not website:
        return None
    parsed = urlsplit(unescape(website[1]))
    if not parsed.hostname or parsed.username or parsed.password or parsed.port or "." not in parsed.hostname:
        return None
    # Keep the linked host, use TLS on all downstream requests.
    origin = "https://" + parsed.hostname.lower()
    description = " ".join(text(m) for m in re.findall(r'<article\b(?=[^>]*id="(?:CPH1_plIntro|plBusi)")[^>]*>(.*?)</article>', html, re.I | re.S))
    sector = text(fields.get("行業別", ""))
    software_sector = bool(re.search(r"程式設計|軟體|資訊服務|資料處理|電腦諮詢|資訊供應", sector))
    # Use hiring and sector signals only for discovery. Software users can also mention ERP in a job ad.
    if not software_sector and not PRODUCT.search(description):
        return None
    rank = (bool(PRODUCT.search(description)), software_sector, score(description), discovery_score)
    return rank, {"name": name, "url": url, "website": origin, "quote": size, "softwareProduct": bool(PRODUCT.search(description))}


def refresh():
    checked_at = datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")
    queries = [{"jobno": n} for n in ("08", "080201", "080202", "080203", "080205", "080301", "080302", "080304", "080190", "210301", "210303", "210304")]
    queries += [{"zipno": n} for n in (
        "100", "104", "105", "106", "110", "114", "115", "220", "221", "231", "235", "242",
        "300", "302", "330", "403", "404", "407", "408", "701", "702", "710", "800", "802", "806", "807", "813",
    )]
    employers = {}
    for query in queries:
        discover(read(FEED + "?" + urlencode(dict(query, count=1000))), employers)
    ranked = sorted(employers.items(), key=lambda item: (-item[1][1], item[0]))[:220]
    observations = []
    with ThreadPoolExecutor(max_workers=2) as workers:
        for i in range(0, len(ranked), 2):
            observations.extend(value for value in workers.map(observe, ranked[i:i+2]) if value)
    unique = {}
    for _, row in sorted(observations, key=lambda pair: pair[0], reverse=True):
        unique.setdefault(row["website"], row)
    entries = list(unique.values())
    if len(entries) < 10:
        raise ValueError(f"Only {len(entries)} employer size fields with a linked website")
    print(f"Discovered {len(employers)} employers, read {len(ranked)} profiles, verified {len(entries)} unique sites", flush=True)
    return {"checkedAt": checked_at, "entries": entries}


if __name__ == "__main__":
    payload = json.dumps(refresh(), ensure_ascii=False)
    if sys.argv[1:2] == ["--preview"]:
        with open(sys.argv[2], "w") as output:
            output.write(payload)
    else:
        import urllib.request
        origin = "https://rollon.com.tw"
        token = os.environ["PROSPECT_EMPLOYER_INDEX_TOKEN"]
        request = urllib.request.Request(origin + "/api/internal/employer-index", method="PUT", data=payload.encode(),
                                         headers={"Origin": origin, "Authorization": "Bearer " + token, "Content-Type": "application/json"})
        class NoRedirect(urllib.request.HTTPRedirectHandler):
            def redirect_request(self, *args):
                return None
        with urllib.request.build_opener(NoRedirect()).open(request, timeout=25) as response:
            print(response.read().decode())

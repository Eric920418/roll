"""Refresh company-published size fields from the NCCU Career Center's public directory."""
import json
import os
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from html import unescape
from urllib.parse import quote, urlsplit
from urllib.request import Request, urlopen

BASE = "https://cd.nccu.edu.tw"
KEYWORDS = (
    "SaaS", "訂閱", "POS", "CRM", "ERP", "電商", "人資", "人工智慧", "數據", "資安", "software",
    "軟體", "雲端", "平台", "科技", "資訊", "數位", "系統", "商務", "智能", "智慧",
    "創新", "零售", "新創", "管理", "行銷", "資料", "互動", "雲",
)
PROFILE = re.compile(r'https://cd\.nccu\.edu\.tw/company/view/[1-9]\d*')
PRODUCT = re.compile(r'SaaS|軟體即服務|軟體服務平台|雲端(?:軟體|系統|平台)|訂閱制', re.I)
BUSINESS = re.compile(r'B2B|企業客戶|企業用戶|商家|品牌客戶|企業級|ERP|CRM|POS 系統', re.I)
SOFTWARE = re.compile(r'SaaS|雲端|軟體|平台|software', re.I)


def read(url):
    request = Request(url, headers={"User-Agent": "NOVA-Employer-Index/1.0"})
    with urlopen(request, timeout=15) as response:
        if urlsplit(response.url).netloc != "cd.nccu.edu.tw":
            raise ValueError("Unexpected directory redirect")
        return response.read(1000000).decode("utf-8")


def plain(html):
    return " ".join(unescape(re.sub(r'<[^>]*>', ' ', html)).split())


def discover():
    urls = {}
    for word in KEYWORDS:
        prefix = BASE + "/company_list/q/keyword/" + quote(word)
        listing = read(prefix)
        for offset in range(0, 300, 30):
            if offset:
                if not re.search(r'/'+str(offset)+r'" data-ci-pagination-page=', listing):
                    break
                listing = read(prefix + "/" + str(offset))
            for url in re.findall(r'class="company-item" href="([^"]+)"', listing):
                if PROFILE.fullmatch(url):
                    urls[url] = None
    return list(urls)


def observe(url):
    html = read(url)
    metadata = html.partition('id="company-metadata"')[2].partition("</dl>")[0]
    fields = {plain(k).strip("：:"): v for k, v in re.findall(r'<dt>(.*?)</dt>\s*<dd>(.*?)</dd>', metadata, re.S)}
    size = plain(fields.get("員工人數", ""))
    link = re.search(r'href="(https?://[^"]+)"', fields.get("網址", ""), re.I)
    name = re.search(r'<h1>([^<]+)</h1>', html)
    if not link or not name or not re.fullmatch(r'(?:[1-9]\d*|[1-9]\d{0,2}(?:,\d{3})+)(?:\s*[-–~至]\s*[1-9]\d*)?\s*人?', size):
        return None
    bounds = [int(v) for v in re.findall(r"\d+", size.replace(",", ""))]
    if bounds[-1] < bounds[0]:
        return None
    site = urlsplit(unescape(link[1]))
    if not site.hostname or site.username or site.password or site.port or "." not in site.hostname:
        return None
    description = plain(html.partition('id="company-introduction"')[2].partition('id="company-vacancy"')[0])
    if not SOFTWARE.search(description):
        return None
    score = 8 * bool(PRODUCT.search(description)) + 3 * bool(BUSINESS.search(description))
    score += 3 * bool(re.search(r"自有產品|自有品牌|自主研發|自行研發|自主開發|每月|月費", description))
    score -= 5 * bool(re.search(r"代理商|經銷商|行銷代理|公關顧問", description))
    score += 2 * bool(re.search(r'新創|startup|創立於|成立於', description, re.I))
    return score, {"name": plain(name[1]), "url": url, "website": "https://" + site.hostname, "quote": size, "softwareProduct": bool(PRODUCT.search(description))}


def refresh():
    checked = datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")
    urls = discover()
    with ThreadPoolExecutor(max_workers=2) as pool:
        rows = [row for row in pool.map(observe, urls) if row]
    unique = {}
    sizes = {}
    for _, row in sorted(rows, key=lambda pair: pair[0], reverse=True):
        domain = row["website"].removeprefix("https://").removeprefix("www.")
        sizes.setdefault(domain, set()).add(row["quote"])
        unique.setdefault(domain, row)
    entries = [row for domain, row in unique.items() if len(sizes[domain]) == 1][:300]
    if len(entries) < 10:
        raise ValueError(f"Only {len(entries)} employer fields and websites found")
    print(f"Checked {len(urls)} directory profiles; extracted {len(entries)} software-related employer sites", flush=True)
    return {"checkedAt": checked, "entries": entries}


if __name__ == "__main__":
    payload = json.dumps(refresh(), ensure_ascii=False).encode()
    if sys.argv[1:2] == ["--preview"]:
        with open(sys.argv[2], "wb") as out:
            out.write(payload)
    else:
        from urllib.request import HTTPRedirectHandler, build_opener
        class NoRedirect(HTTPRedirectHandler):
            def redirect_request(self, *args):
                return None
        origin = "https://rollon.com.tw"
        request = Request(origin + "/api/internal/employer-index", method="PUT", data=payload,
                          headers={"Origin": origin, "Authorization": "Bearer " + os.environ["PROSPECT_EMPLOYER_INDEX_TOKEN"], "Content-Type": "application/json"})
        with build_opener(NoRedirect()).open(request, timeout=25) as response:
            print(response.read().decode())

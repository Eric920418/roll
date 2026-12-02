"""Collect public organization fields from the FinTechSpace startup directory."""
import json
import os
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from html import unescape
from urllib.error import HTTPError
from urllib.parse import urlsplit, urlunsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener, urlopen

ORIGIN = "https://www.fintechspace.com.tw"
DIRECTORY = ORIGIN + "/zh-hant/accelerator-programme-team/"
PROFILE = re.compile(re.escape(ORIGIN) + r"/zh-hant/fintech_team/[\w%.-]+/", re.ASCII)
PRODUCT = re.compile(
    r"\b(?:SaaS|API|SDK|eKYC)\b|軟體即服務|雲端(?:軟體|工具|平台|系統|方案|財務|記帳)|訂閱制|軟體平台|管理系統|管理工具|電子(?:簽名|簽署|簽核|印信)|遠距簽署|對話式商務|行銷模組|software platform",
    re.I,
)


def read(url):
    request = Request(url, headers={"User-Agent": "NOVA-Employer-Index/1.0"})
    with urlopen(request, timeout=12) as response:
        if response.url != url:
            raise ValueError("Unexpected FinTechSpace redirect")
        return response.read(1_200_000).decode("utf-8")


def text(raw):
    return " ".join(unescape(re.sub(r"<[^>]*>", " ", raw)).split())


def observe(url):
    try:
        html = read(url)
    except HTTPError as error:
        if error.code in (404, 410):
            return None
        raise
    headings = [text(h) for h in re.findall(r"<h2\b[^>]*>(.*?)</h2>", html, re.S | re.I)]
    if not all(field in headings for field in ("團隊名稱", "員工人數", "公司地區", "最近更新日期：")):
        return None
    name = headings[headings.index("團隊名稱") + 1]
    region = headings[headings.index("公司地區") + 1]
    size, unit = headings[headings.index("員工人數") + 1:][:2]
    updated = headings[headings.index("最近更新日期：") + 1]
    if not re.search(r"台灣|臺灣", region) or not re.fullmatch(r"[1-9]\d{0,6}", size) or unit != "人":
        return None
    try:
        published = datetime.strptime(updated, "%Y/%m/%d").date()
    except ValueError:
        return None
    if not 0 <= (datetime.now(timezone(timedelta(hours=8))).date() - published).days <= 365:
        return None
    linked = re.search(r"Official Website\s*</span>[:：]\s*<span>\s*<a\s+href=[\"'](https?://[^\"']+)", html, re.I)
    if not linked:
        return None
    site = urlsplit(unescape(linked[1]))
    if not site.hostname or site.username or site.password or site.port or "." not in site.hostname:
        return None
    description = text(html.partition(">團隊介紹</h2>")[2].partition('id="team_contact"')[0])
    return {"name": name, "url": url, "website": urlunsplit(("https", site.hostname, site.path.rstrip("/"), "", "")), "quote": size + " 人",
            "softwareProduct": bool(PRODUCT.search(description)), "sourceUpdatedAt": published.isoformat()}


def refresh():
    checked = datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")
    links = dict.fromkeys(unescape(link) for link in re.findall(r'href=[\"\']([^\"\']+)', read(DIRECTORY)))
    urls = [url for url in links if PROFILE.fullmatch(url)][:100]
    with ThreadPoolExecutor(max_workers=2) as workers:
        rows = [row for row in workers.map(observe, urls) if row]
    domains = {}
    for row in rows:
        domains.setdefault(urlsplit(row["website"]).hostname.removeprefix("www."), []).append(row)
    entries = [max(group, key=lambda row: row["sourceUpdatedAt"]) for group in domains.values()
               if len({row["quote"] for row in group}) == 1]
    if len(entries) < 10:
        raise ValueError(f"Only {len(entries)} recent FinTechSpace team profiles with size and website")
    print(f"Checked {len(urls)} profiles, found {len(entries)} recent company size and website observations", flush=True)
    return {"checkedAt": checked, "entries": entries}


if __name__ == "__main__":
    payload = json.dumps(refresh(), ensure_ascii=False).encode()
    if sys.argv[1:2] == ["--preview"]:
        with open(sys.argv[2], "wb") as output:
            output.write(payload)
    else:
        class NoRedirect(HTTPRedirectHandler):
            def redirect_request(self, *args):
                return None
        origin = "https://rollon.com.tw"
        request = Request(origin + "/api/internal/employer-index", method="PUT", data=payload,
                          headers={"Origin": origin, "Authorization": "Bearer " + os.environ["PROSPECT_EMPLOYER_INDEX_TOKEN"],
                                   "Content-Type": "application/json"})
        with build_opener(NoRedirect()).open(request, timeout=25) as response:
            print(response.read().decode())

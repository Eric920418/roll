import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { extractText, getDocumentProxy } from "unpdf";
import sources from "../src/lib/prospecting/annual-report-sources.json" with { type: "json" };

const title = /截至(?:本)?年報刊印日止從業員工(?:資料|人數)/;
const dateColumn = /(\d{3})\s*年(?:\s*度)?\s*(?:截至)?\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/;
const employeeTotal = /^\s*合\s*計\s+((?:[1-9]\d{0,6}|[1-9]\d{0,2}(?:,\d{3})+)(?:\s+(?:[1-9]\d{0,6}|[1-9]\d{0,2}(?:,\d{3})+)){2})\s*$/m;
const compact = value => value.normalize("NFKC").replace(/\s/g, "");

export function workforceTable(pages, today) {
  const matches = pages.flatMap((page, index) => {
    const section = page.normalize("NFKC").split(title)[1]?.split(/(?:平均年歲|平\s+均\s+年\s+歲|環保支出)/)[0];
    if (!section || !compact(section).includes("員工人數")) return [];
    const total = section.match(employeeTotal);
    if (!total) return [];
    const header = section.slice(0, total.index);
    const stated = header.match(dateColumn);
    if (!stated || (header.slice(0, stated.index).match(/\d{3}\s*年\s*度/g) || []).length !== 2) return [];
    const [, year, month, day] = stated;
    const sourceUpdatedAt = `${Number(year) + 1911}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    const date = new Date(`${sourceUpdatedAt}T00:00:00Z`);
    if (!Number.isFinite(+date) || date.toISOString().slice(0, 10) !== sourceUpdatedAt || +today - +date < 0 || +today - +date >= 366 * 86400000) return [];
    return [{ sourceUpdatedAt, quote: total[1].trim().split(/\s+/).at(-1) + " 人", page: index + 1 }];
  });
  return matches.length === 1 ? matches[0] : null;
}

function reportLinks(html, source) {
  const blocks = source.yearInFilename ? [html] : [...html.matchAll(/<tr\b[^>]*data-year="(\d{3})年度"[^>]*>[\s\S]*?<\/tr>/g)]
    .filter(([row]) => /<td>\s*股東會年報\s*<\/td>/.test(row)).map(([row, year]) => `${year} ${row}`);
  return blocks.flatMap(block => [...block.matchAll(/\bhref=["']([^"']+\.pdf)["']/gi)].flatMap(([, href]) => {
    const url = new URL(href, source.listing);
    if (!url.href.startsWith(source.reportDirectory) || url.search || url.hash) return [];
    const filename = decodeURIComponent(url.pathname.split("/").at(-1));
    const year = source.yearInFilename ? filename.match(/(1\d{2})年(?:度)?(?:股東會)?年報/)?.[1] : block.slice(0, 3);
    return year ? [{ url: url.href, year: +year, revised: /修訂/.test(filename) }] : [];
  })).sort((a, b) => b.year - a.year || Number(b.revised) - Number(a.revised));
}

async function publicDocument(url, type, limit) {
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(20000), headers: { "User-Agent": "NOVA-Employer-Index/1.0" } });
  if (!response.ok || !response.headers.get("content-type")?.toLowerCase().includes(type)) throw new Error(`${new URL(url).hostname} reported HTTP ${response.status} or an unexpected content type`);
  const chunks = [];
  let bytes = 0;
  for await (const chunk of response.body) {
    bytes += chunk.byteLength;
    if (bytes > limit) throw new Error(`${new URL(url).hostname} exceeded the document size limit`);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function observe(source, today) {
  const listing = await publicDocument(source.listing, "text/html", 1_500_000);
  const report = reportLinks(listing.toString(), source)[0];
  if (!report) throw new Error("No annual report linked by the issuer");
  const pdfBytes = await publicDocument(report.url, "application/pdf", 12_000_000);
  const pdf = await getDocumentProxy(pdfBytes, { isEvalSupported: false, verbosity: 0 });
  try {
    if (pdf.numPages > 300) throw new Error("Annual report exceeds the page limit");
    const { text } = await extractText(pdf);
    const hostname = new URL(source.website).hostname;
    if (!text.slice(0, 5).some(page => compact(page).includes(hostname)) || !text.some(page => compact(page).includes(source.name))) {
      throw new Error("Annual report issuer does not match the listing");
    }
    const workforce = workforceTable(text, today);
    if (!workforce) throw new Error("No unambiguous dated employee total in the latest report");
    const { page, ...size } = workforce;
    const softwareProduct = /\bSaaS\b|軟體即服務|訂閱制平台|資安即服務訂閱/i.test(text.slice(0, 12).join("\n").normalize("NFKC"));
    return { name: source.name, website: source.website, url: `${report.url}#page=${page}`, softwareProduct, ...size };
  } finally {
    await pdf.loadingTask.destroy();
  }
}

async function main() {
  const checkedAt = new Date().toISOString();
  const today = new Date(new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Taipei" }) + "T00:00:00Z");
  const results = await Promise.allSettled(sources.map(source => observe(source, today)));
  const entries = results.flatMap((result, index) => {
    if (result.status === "fulfilled") return [result.value];
    console.error(`${sources[index].name}: ${result.reason.message}`);
    return [];
  });
  if (!entries.length) throw new Error("No dated annual-report observations to publish");
  const body = JSON.stringify({ checkedAt, entries });
  console.log(`Verified ${entries.length} of ${sources.length} issuer annual reports`);
  const [, , mode, output] = process.argv;
  if (mode === "--preview" && output) return writeFile(output, body, { mode: 0o600 });
  if (mode) throw new Error("Expected --preview <file> or no arguments");
  const origin = "https://rollon.com.tw";
  const token = process.env.PROSPECT_EMPLOYER_INDEX_TOKEN;
  if (!token) throw new Error("Missing employer index credential");
  const response = await fetch(origin + "/api/internal/employer-index", {
    method: "PUT", body, redirect: "error", signal: AbortSignal.timeout(25000),
    headers: { Origin: origin, Authorization: "Bearer " + token, "Content-Type": "application/json" },
  });
  const result = await response.text();
  if (!response.ok) throw new Error(`Index update HTTP ${response.status}: ${result}`);
  console.log(result);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();

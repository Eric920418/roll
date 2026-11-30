// Only fixed public directory URLs. This job receives no member data or database credentials.
const origin = "https://www.yourator.co";
const observed = new Map();
const seen = new Set();
const counts = { listed: 0, eligibleProfiles: 0, sizeFields: 0, statuses: {} };
const checkedAt = new Date().toISOString();
const token = process.env.PROSPECT_EMPLOYER_INDEX_TOKEN;
if (!token) throw new Error("Missing employer index credential");
const read = path => fetch(origin + path, { redirect: "error", signal: AbortSignal.timeout(10000) });
async function observe(c) {
  if (c.country?.code !== "TW" || !/^[\w .-]{1,120}$/.test(c.enName) || seen.has(c.enName)) return;
  seen.add(c.enName);
  const path = "/companies/" + encodeURIComponent(c.enName);
  counts.eligibleProfiles++;
  const r = await read(path + "?locale=zh-TW");
  counts.statuses[r.status] = (counts.statuses[r.status] || 0) + 1;
  if (r.status === 403 || r.status === 429) throw new Error("Publisher denied or limited profile reads (HTTP " + r.status + ")");
  if (!r.ok) return;
  const html = await r.text();
  const field = html.match(/<p\b[^>]*class=["'][^"']*\bbasic-info__icon--scale\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/i);
  const quote = field?.[1].replace(/<svg\b[\s\S]*?<\/svg>/gi, "").replace(/<[^>]+>/g, "").trim();
  if (!quote || !/^\d[\d,]*\s*(?:[-–~至]\s*\d[\d,]*)?\s*(?:人|employees?|people)$/i.test(quote)) return;
  counts.sizeFields++;
  for (const a of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    if (!a[1].startsWith("https://") || !/class=["'][^"']*\bfa-globe\b/.test(a[2])) continue;
    const website = new URL(a[1]).origin;
    observed.set(website, { name: c.brand, url: origin + path, website, quote });
    return;
  }
}
for (const filter of ["tag%5B%5D=SaaS", "category%5B%5D=SaaS+%2F+%E5%95%86%E5%8B%99%E6%9C%8D%E5%8B%99"]) {
  for (let page = 1; page <= 6; page++) {
    const response = await read("/api/v2/companies?locale=zh-TW&all_companies=true&" + filter + "&page=" + page);
    if (!response.ok) throw new Error("Directory HTTP " + response.status);
    const { companies, totalPages } = await response.json();
    counts.listed += companies.length;
    for (let i = 0; i < companies.length; i += 3) {
      await Promise.all(companies.slice(i, i+3).map(observe));
    }
    if (page >= totalPages) break;
  }
}
console.log(JSON.stringify(counts));
if (observed.size < 10) throw new Error("Insufficient readable employer profiles to refresh index");
const r = await fetch("https://rollon.com.tw/api/internal/employer-index", {
  method: "PUT", redirect: "error", signal: AbortSignal.timeout(20000),
  headers: { Origin: "https://rollon.com.tw", Authorization: "Bearer " + token, "Content-Type": "application/json" },
  body: JSON.stringify({ checkedAt, entries: [...observed.values()] }),
});
if (!r.ok) throw new Error("Index update HTTP " + r.status);
console.log(await r.text());

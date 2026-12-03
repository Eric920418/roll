import "server-only";
import { get } from "node:https";
import { lookup } from "node:dns";
import { z } from "zod";
import { publicWebsite, specialistContactSource, specialistInbox } from "@/lib/validation/prospect-schema";
import { publicProspectAddress } from "@/lib/validation/prospect-contact";
import { providerCompanySchema, type PublicProspect } from "./schema";
import { worldwideMarket } from "./research-contract";
const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");
const official = (url: string, website: string) => publicWebsite(url) && (host(url) === host(website) || host(url).endsWith(`.${host(website)}`));
const maxHtmlBytes = 2 * 1024 * 1024;
export function contactPath(url: string) {
  const { pathname, hash } = new URL(url);
  try {
    const path = decodeURI(pathname);
    return /(?:contact|enquir|inquir|聯絡|聯繫|联系我们|(?:^|\/)(?:(?:book|request|get|schedule)(?:-a)?-)?demo(?:$|[/.#])|talk-to-sales)/i.test(path + decodeURI(hash)) && !/(?:privacy|legal|careers?|jobs?|terms)/i.test(path);
  } catch { return false; }
}
export async function readPublicPage(value: string, website: string): Promise<{ url: string; html: string } | null> {
  const signal = AbortSignal.timeout(7000); let url = value;
  for (let redirects = 0; redirects <= 2; redirects++) {
    if (!official(url, website)) return null;
    const page = await new Promise<{ status: number; location?: string; html?: string } | null>(resolve => {
      const request = get(url, { signal, family: 4, headers: { "User-Agent": "NOVA-Contact-Check/1.0", "Accept-Encoding": "identity" }, lookup: (hostname, _options, callback) => lookup(hostname, { family: 4, all: true }, (error, addresses) => {
        const address = addresses?.find(v => publicProspectAddress(v.address));
        callback(error || (!address ? new Error("Public address required") : null), address?.address || "", 4);
      }) }, result => {
        const status = result.statusCode || 0;
        if (status < 200 || status >= 300) { resolve({ status, location: result.headers.location }); result.destroy(); return; }
        if (!/text\/html|application\/xhtml\+xml/i.test(result.headers["content-type"] || "") || Number(result.headers["content-length"] || 0) > maxHtmlBytes) { result.destroy(); resolve(null); return; }
        const chunks: Buffer[] = []; let size = 0;
        result.on("data", chunk => { size += chunk.length; if (size > maxHtmlBytes) { result.destroy(); resolve(null); } else chunks.push(Buffer.from(chunk)); });
        result.on("end", () => resolve({ status, html: Buffer.concat(chunks).toString("utf8") }));
        result.on("error", () => resolve(null)); result.on("aborted", () => resolve(null));
      });
      request.on("error", () => resolve(null));
    });
    if (!page) return null;
    if (page.html !== undefined) return { url, html: page.html };
    if (![301, 302, 303, 307, 308].includes(page.status) || !page.location) return null;
    try { url = new URL(page.location, url).href; } catch { return null; }
  }
  return null;
}
const sharedInbox = (email: string) => /^(?:info|hello|contact|sales|support|admin|office|team|service|enquiries|inquiries|business|marketing)(?:[+._-].*)?$/i.test(email.split("@")[0]);
function text(html: string) {
  return html.replace(/<!--[\s\S]*?-->/g, " ").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ").replace(/&#(?:x([0-9a-f]+)|(\d+));?/gi, (_, hex, dec) => { const n = parseInt(hex || dec, hex ? 16 : 10); return n <= 0x10ffff ? String.fromCodePoint(n) : ""; }).replace(/&commat;/gi, "@").replace(/&period;/gi, ".");
}
function protectedEmail(html: string) {
  // Keep the official page as the contact route; do not invent or publish a decoded inbox.
  for (const [, hex] of html.matchAll(/<a\b[^>]*\shref\s*=\s*["']\/cdn-cgi\/l\/email-protection#([a-f0-9]{6,510})["'][^>]*>/gi)) {
    if (hex.length % 2) continue;
    const bytes = Buffer.from(hex, "hex"), email = Buffer.from(bytes.subarray(1).map(byte => byte ^ bytes[0])).toString("utf8");
    if (z.email().max(254).safeParse(email).success) return true;
  }
  return false;
}
// Some official contact pages render the actual form in the browser. Only
// count a published provider definition with a visible reply and message field.
export async function publishedHubSpotInquiry(html: string, load: typeof fetch = fetch) {
  const scripts = html.replace(/<!--[\s\S]*?-->/g, "").matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi);
  for (const [, script] of scripts) {
    if (!/hbspt\.forms\.create\s*\(/.test(script)) continue;
    const portal = script.match(/\bportalId\s*:\s*["']?(\d{1,14})["']?\s*[,}]/)?.[1];
    const id = script.match(/\bformId\s*:\s*["']([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})["']/i)?.[1];
    const region = script.match(/\bregion\s*:\s*["'](na1|na2|eu1|ap1)["']/)?.[1] || "na1";
    if (!portal || !id) continue;
    const origins = new Set(["forms.hsforms.com", "forms-na1.hsforms.com", "forms-na2.hsforms.com", "forms-eu1.hsforms.com", "forms-ap1.hsforms.com"]);
    const origin = region === "na1" ? "forms.hsforms.com" : "forms-" + region + ".hsforms.com";
    const path = `/embed/v3/form/${portal}/${id}/json`;
    try {
      const options = { redirect: "manual", signal: AbortSignal.timeout(4500) } as const;
      let response = await load(`https://${origin}${path}`, options);
      if ([301, 302, 303, 307, 308].includes(response.status)) {
        const location = response.headers.get("location");
        if (!location) return false;
        const target = new URL(location, `https://${origin}${path}`);
        if (!origins.has(target.hostname) || target.origin !== `https://${target.hostname}` || target.href !== `${target.origin}${path}`) return false;
        response = await load(target.href, options);
      }
      if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) return false;
      const {form} = await response.json();
      if (String(form?.portalId) !== portal || form?.guid !== id || form.isPublished !== true || !Array.isArray(form.formFieldGroups)) return false;
      const fields = form.formFieldGroups.flatMap((g: {fields?: {name: string; hidden?: boolean}[]}) => g.fields || []).filter((f: {hidden?: boolean}) => !f.hidden);
      return fields.some((f: {name: string}) => f.name === "email") && fields.some((f: {name: string}) => /^(message|inquiry|enquiry|your_message)$/.test(f.name));
    } catch { return false; }
  }
  return false;
}
export async function verifyCompany(raw: unknown, country: string, read = readPublicPage): Promise<{ company?: PublicProspect; rejection?: string }> {
  const parsed = providerCompanySchema.safeParse(raw);
  if (!parsed.success) return { rejection: "invalid_fields" };
  const c = parsed.data;
  if (c.icp_fit?.classification === "outside") return { rejection: "outside_icp" };
  if (country !== worldwideMarket && c.country_code !== country) return { rejection: "wrong_country" };
  if (c.domain.toLowerCase().replace(/^www\./, "").replace(/\.$/, "") !== host(c.website_url)) return { rejection: "domain_mismatch" };
  // A provider label is not a quote: verify that at least one public fit source is readable.
  const fit = c.fit_evidence[0], fitPage = await read(fit.source_url, new URL(fit.source_url).origin);
  if (!fitPage || !text(fitPage.html).replace(/<[^>]*>/g, " ").trim()) return { rejection: "unavailable_fit_source" };
  const routes = [
    ...c.contacts.people.filter(p => p.email && p.email_status === "published" && p.email_source_url).map(p => ({ email: p.email!, url: p.email_source_url!, name: p.role_status === "published" ? p.name : null, role: p.role_status === "published" ? p.role || null : null })),
    ...c.contacts.emails.filter(e => e.status === "published").map(e => ({ email: e.value, url: e.source_url, name: null, role: null })),
  ].filter(r => official(r.url, c.website_url) && !specialistContactSource(r.url) && !specialistInbox(r.email));
  const contactPages = new Set(c.contacts.contact_pages.filter(p => p.access === "public" && official(p.url, c.website_url) && !specialistContactSource(p.url)).map(p => p.url));
  const urls = [...new Set([...routes.map(r => r.url), ...contactPages, ...c.fit_evidence.filter(e => official(e.source_url, c.website_url) && contactPath(e.source_url)).map(e => e.source_url), c.website_url])].slice(0, 2);
  const pages = new Map<string, { url: string; html: string }>();
  for (const url of urls) { const page = url === fit.source_url ? fitPage : await read(url, c.website_url); if (page && !specialistContactSource(page.url)) pages.set(url, page); }
  let contact: PublicProspect["contact"] | undefined;
  for (const route of routes) {
    const page = pages.get(route.url); if (!page) continue;
    const published = text(page.html).match(/[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9.-]+\.[a-z]{2,}/gi) || [];
    if (published.some(v => v.toLowerCase() === route.email.toLowerCase())) { contact = { kind: "email", value: route.email, source: page.url, name: !sharedInbox(route.email) && route.name && text(page.html).includes(route.name) ? route.name : null, role: !sharedInbox(route.email) && route.name && route.role && text(page.html).includes(route.name) && text(page.html).includes(route.role) ? route.role : null }; break; }
  }
  const businessForm = (html: string, url: string) => (text(html).match(/<form\b[^>]*>[\s\S]*?<\/form>/gi) || []).some(form =>
    /<textarea\b|name\s*=\s*["'](?:message|subject|enquiry|inquiry)["']/i.test(form) ||
    /type\s*=\s*["']email["']/i.test(form) && /name\s*=\s*["'][^"']*(?:company|公司|企業)/i.test(form) && /type\s*=\s*["']submit["']|<button\b/i.test(form) && /contact|enquir|inquir|諮詢|洽詢|聯絡|聯繫|想瞭解的服務/i.test(form) ||
    /demo/i.test(new URL(url).pathname) && /type\s*=\s*["']email["']/i.test(form) && /type\s*=\s*["']submit["']|<button\b/i.test(form) &&
    /(?:request|schedule|book|get)\s+(?:your\s+|a\s+)?demo/i.test(form.replace(/<[^>]*>/g, " ")));
  const qualifies = async (page: { url: string; html: string }) => !specialistContactSource(page.url) && (contactPath(page.url) || contactPages.has(page.url)) && (
    protectedEmail(text(page.html)) ||
    [...text(page.html).matchAll(/href\s*=\s*["']mailto:([^"'?\s]+)/gi)].some(m => z.email().safeParse(m[1]).success && !specialistInbox(m[1])) ||
    businessForm(page.html, page.url) || /hbspt\.forms\.create/.test(page.html) && await publishedHubSpotInquiry(page.html)
  );
  if (!contact) {
    let page;
    for (const candidate of pages.values()) if (await qualifies(candidate)) { page = candidate; break; }
    if (!page) {
      const homepage = pages.get(c.website_url);
      const links = homepage ? [...homepage.html.matchAll(/href\s*=\s*["']([^"']{1,2000})["']/gi)].flatMap(m => { try { const u = new URL(m[1], homepage.url).href; return official(u, c.website_url) && contactPath(u) ? [u] : []; } catch { return []; } }) : [];
      if (links[0] && !pages.has(links[0])) { const fetched = await read(links[0], c.website_url); if (fetched && await qualifies(fetched)) page = fetched; }
    }
    if (page) contact = { kind: "page", value: page.url, source: page.url, name: null, role: null };
  }
  if (!contact) for (const page of pages.values()) {
    const published = text(page.html).match(/[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9.-]+\.[a-z]{2,}/gi) || [];
    const email = published.find(value => z.email().max(254).safeParse(value).success && !specialistInbox(value) && (value.toLowerCase().split("@")[1] === host(c.website_url)));
    if (email) { contact = { kind: "email", value: email, source: page.url, name: null, role: null }; break; }
  }
  if (!contact) return { rejection: "no_verified_contact" };
  return { company: { id: c.company_id, name: c.name, website: c.website_url, country: c.country_code || worldwideMarket, quality: c.match_quality, note: c.match_note || null, evidence: c.fit_evidence, researchedAt: c.researched_at, contact } };
}

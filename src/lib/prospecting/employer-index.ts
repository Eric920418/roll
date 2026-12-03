import { z } from "zod";
import { publicWebsite } from "@/lib/validation/prospect-schema";
import annualReportSources from "./annual-report-sources.json";

export const indexKey = "prospecting.public-employer-index.v1";
export const taiwanJobsKey = "prospecting.taiwanjobs-employer-index.v1";
export const taiwanJobsProfile = (url: string) => /^https:\/\/job\.taiwanjobs\.gov\.tw\/Internet\/jobwanted\/company_desc2\.aspx\?EMPLOYER_ID=[1-9]\d{0,17}$/.test(url);
export const campusKey = "prospecting.nccu-employer-index.v1";
export const campusProfile = (url: string) => /^https:\/\/cd\.nccu\.edu\.tw\/company\/view\/[1-9]\d{0,9}$/.test(url);
export const startupEmployerProfile = (url: string) => /^https:\/\/www\.ycombinator\.com\/companies\/[a-z0-9][a-z0-9-]{0,100}$/.test(url);
export const startupDirectoryUrl = "https://www.ycombinator.com/companies/industry/saas";
export function startupDirectoryPage(url: string, html: string) {
  try {
    const source = new URL(url), expected = new URL(startupDirectoryUrl);
    if (source.origin !== expected.origin || source.pathname !== expected.pathname ||
        [...source.searchParams.keys()].some(key => key !== "page")) return null;
    const page = Number(source.searchParams.get("page") || "1");
    const encoded = html.match(/\bdata-page="([^"]+)"/)?.[1];
    if (!encoded) return null;
    const decoded = encoded.replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
    const parsed = z.object({ currentPage: z.number().int().min(1).max(100), totalPages: z.number().int().min(1).max(100),
      industrySlug: z.literal("saas"), companies: z.array(z.unknown()).max(100),
    }).safeParse(JSON.parse(decoded)?.props);
    if (!parsed.success || parsed.data.currentPage !== page || page > parsed.data.totalPages) return null;
    const company = z.object({ name: z.string().min(1).max(200), slug: z.string().regex(/^[a-z0-9][a-z0-9-]{0,100}$/),
      website: z.string().max(500).refine(publicWebsite), ycdc_status: z.literal("Active"), team_size: z.number().int().positive().max(10000000),
      tags: z.string().max(100).array().max(50),
    });
    const entries = parsed.data.companies.flatMap(raw => {
      const row = company.safeParse(raw);
      if (!row.success) return [];
      const c = row.data;
      return [{ name: c.name, url: "https://www.ycombinator.com/companies/" + c.slug,
        website: new URL(c.website).origin, quote: c.team_size + " people", tags: c.tags }];
    });
    return { page, totalPages: parsed.data.totalPages, entries };
  } catch { return null; }
}
export const fintechSpaceKey = "prospecting.fintechspace-employer-index.v1";
export const fintechSpaceProfile = (url: string) => /^https:\/\/www\.fintechspace\.com\.tw\/zh-hant\/fintech_team\/[\w%.-]+\/$/.test(url);
export const annualReportKey = "prospecting.annual-report-employer-index.v1";
export const socialInnovationKey = "prospecting.social-innovation-employer-index.v1";
export const socialInnovationProfile = (url: string) => /^https:\/\/startup\.sme\.gov\.tw\/sitaiwan\/Home\/Org\?Fid=[1-9]\d{0,9}$/.test(url);
const annualReportIssuer = (url: string) => /^https:\/\/[^?#]+\.pdf#page=[1-9]\d{0,2}$/.test(url) && annualReportSources.find(source => url.startsWith(source.reportDirectory));
export const annualReportProfile = (url: string) => Boolean(annualReportIssuer(url));
export const taiwanEmployerKeys = [campusKey, taiwanJobsKey, fintechSpaceKey, annualReportKey, socialInnovationKey] as const;
export const employerSourceKey = (url: string) => campusProfile(url) ? campusKey : taiwanJobsProfile(url) ? taiwanJobsKey : fintechSpaceProfile(url) ? fintechSpaceKey
  : annualReportProfile(url) ? annualReportKey : socialInnovationProfile(url) ? socialInnovationKey : indexKey;
export function disputedAnnualReport(entry: { url: string; sourceUpdatedAt?: string }) {
  const issuer = annualReportIssuer(entry.url);
  return Boolean(issuer && issuer.conflictObservedOn && entry.sourceUpdatedAt && entry.sourceUpdatedAt <= issuer.conflictObservedOn);
}
// Employer-published counterevidence reviewed against the same legal company.
// Keep it until newer evidence resolves the discrepancy, even if a directory is reindexed.
const reviewedWorkforce = [
  { domains: ["bqool.com", "bqool.com.tw"], url: "https://www.cake.me/companies/bqool.com/team?locale=ja", quote: "51～200人", observedAt: "2026-12-03T00:36:00+08:00" },
  { domains: ["inraytek.com"], url: "https://www.cake.me/companies/inraytek?locale=en", quote: "1 ~ 10", observedAt: "2026-12-03T00:36:00+08:00" },
];
export function opposingWorkforceEvidence(domain: string, employeeMin: number | null, employeeMax: number | null) {
  const report = reviewedWorkforce.find(row => row.domains.includes(domain));
  if (!report) return null;
  const size = employeeBounds(report.quote.normalize("NFKC"));
  return size && (size.min < (employeeMin ?? 0) || size.max > (employeeMax ?? Infinity)) ? report : null;
}
export const employerIndex = z.object({
  checkedAt: z.iso.datetime(),
  entries: z.array(z.object({
    name: z.string().min(1).max(200),
    url: z.url().max(500).refine(url => campusProfile(url) || taiwanJobsProfile(url) || fintechSpaceProfile(url) || annualReportProfile(url) || socialInnovationProfile(url) || /^https:\/\/www\.yourator\.co\/companies\/[\w%.-]+$/.test(url)),
    softwareProduct: z.boolean().optional(),
    sourceUpdatedAt: z.iso.date().optional(),
    website: z.url().max(500).refine(publicWebsite),
    quote: z.string().regex(/^\d[\d,]*\s*(?:[-–~至]\s*\d[\d,]*)?\s*(?:人|employees?|people)?$/i),
  }).strict()).min(1).max(300),
}).strict();
export function currentEmployerIndex(raw: unknown, now = Date.now()) {
  const parsed = employerIndex.safeParse(raw);
  if (!parsed.success) return null;
  const key = employerSourceKey(parsed.data.entries[0].url);
  for (const row of parsed.data.entries) {
    if (employerSourceKey(row.url) !== key) return null;
    if (key !== campusKey && key !== socialInnovationKey && !/(?:人|employees?|people)$/i.test(row.quote)) return null;
    const bounds = employeeBounds(row.quote);
    if (!bounds || bounds.max < bounds.min) return null;
    if (key === annualReportKey) {
      const issuer = annualReportIssuer(row.url);
      if (!issuer || issuer.website !== row.website || issuer.name !== row.name || bounds.min !== bounds.max) return null;
    }
    if (key === socialInnovationKey && (!row.sourceUpdatedAt || !/^[1-9]\d{0,6}$/.test(row.quote))) return null;
  }
  const age = now - Date.parse(parsed.data.checkedAt);
  const maximumAgeHours = key === socialInnovationKey ? 30 * 24 : 72;
  if (age < 0 || age > maximumAgeHours * 3600000) return null;
  if (key !== fintechSpaceKey && key !== annualReportKey && key !== socialInnovationKey) return parsed.data;
  const entries = parsed.data.entries.filter(row => {
    const publishedAge = now - Date.parse(`${row.sourceUpdatedAt}T00:00:00+08:00`);
    return publishedAge >= 0 && publishedAge < 366 * 86400000;
  });
  return entries.length ? { ...parsed.data, entries } : null;
}

export function employeeBounds(field: string) {
  const match = field.match(/^(\d[\d,]*)(?:\s*[-–~至]\s*(\d[\d,]*))?\s*(?:人|employees?|people)?$/i);
  if (!match) return null;
  const integer = (n: string) => /^(?:[1-9]\d*|[1-9]\d{0,2}(?:,\d{3})+)$/.test(n) ? Number(n.replaceAll(",", "")) : 0;
  const min = integer(match[1]), max = integer(match[2] || match[1]);
  return min > 0 && max >= min ? { min, max } : null;
}

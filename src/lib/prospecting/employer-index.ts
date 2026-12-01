import { z } from "zod";
import { publicWebsite } from "@/lib/validation/prospect-schema";

export const indexKey = "prospecting.public-employer-index.v1";
export const taiwanJobsKey = "prospecting.taiwanjobs-employer-index.v1";
export const taiwanJobsProfile = (url: string) => /^https:\/\/job\.taiwanjobs\.gov\.tw\/Internet\/jobwanted\/company_desc2\.aspx\?EMPLOYER_ID=[1-9]\d{0,17}$/.test(url);
export const campusKey = "prospecting.nccu-employer-index.v1";
export const campusProfile = (url: string) => /^https:\/\/cd\.nccu\.edu\.tw\/company\/view\/[1-9]\d{0,9}$/.test(url);
export const employerSourceKey = (url: string) => campusProfile(url) ? campusKey : taiwanJobsProfile(url) ? taiwanJobsKey : indexKey;
export const employerIndex = z.object({
  checkedAt: z.iso.datetime(),
  entries: z.array(z.object({
    name: z.string().min(1).max(200),
    url: z.url().max(500).refine(url => campusProfile(url) || taiwanJobsProfile(url) || /^https:\/\/www\.yourator\.co\/companies\/[\w%.-]+$/.test(url)),
    softwareProduct: z.boolean().optional(),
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
    if (key !== campusKey && !/(?:人|employees?|people)$/i.test(row.quote)) return null;
    const bounds = employeeBounds(row.quote);
    if (!bounds || bounds.max < bounds.min) return null;
  }
  const age = now - Date.parse(parsed.data.checkedAt);
  return age >= 0 && age <= 72 * 3600000 ? parsed.data : null;
}

export function employeeBounds(field: string) {
  const match = field.match(/^(\d[\d,]*)(?:\s*[-–~至]\s*(\d[\d,]*))?\s*(?:人|employees?|people)?$/i);
  if (!match) return null;
  const integer = (n: string) => /^(?:[1-9]\d*|[1-9]\d{0,2}(?:,\d{3})+)$/.test(n) ? Number(n.replaceAll(",", "")) : 0;
  const min = integer(match[1]), max = integer(match[2] || match[1]);
  return min > 0 && max >= min ? { min, max } : null;
}

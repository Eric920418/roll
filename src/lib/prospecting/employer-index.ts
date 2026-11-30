import { z } from "zod";
import { publicWebsite } from "@/lib/validation/prospect-schema";

export const indexKey = "prospecting.public-employer-index.v1";
export const employerIndex = z.object({
  checkedAt: z.iso.datetime(),
  entries: z.array(z.object({
    name: z.string().min(1).max(200),
    url: z.url().max(500).regex(/^https:\/\/www\.yourator\.co\/companies\/[\w%.-]+$/),
    website: z.url().max(500).refine(publicWebsite),
    quote: z.string().regex(/^\d[\d,]*\s*(?:[-–~至]\s*\d[\d,]*)?\s*(?:人|employees?|people)$/i),
  }).strict()).min(1).max(300),
}).strict();
export function currentEmployerIndex(raw: unknown, now = Date.now()) {
  const parsed = employerIndex.safeParse(raw);
  if (!parsed.success) return null;
  const age = now - Date.parse(parsed.data.checkedAt);
  return age >= 0 && age <= 72 * 3600000 ? parsed.data : null;
}

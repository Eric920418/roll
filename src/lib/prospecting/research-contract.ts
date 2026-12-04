import { z } from "zod";
import { publicWebsite } from "@/lib/validation/prospect-schema";
import { campusProfile, employeeBounds, socialInnovationProfile } from "./employer-index";
export const researchProvider = "anthropic_research" as const;
export const worldwideMarket = "GLOBAL" as const;
export const regionContainsChannel = (value: string) => /\blinkedin\b|\bthreads(?:\.(?:net|com))?\b|\bfacebook\b|\binstagram\b|\bdiscord\b|\bslack\b|\bstartup communit(?:y|ies)\b|創業社群|新創社群|社群平台/i.test(value.normalize("NFKC"));
export const regionChannelError = "目標地區請填國家／城市，或留空；LinkedIn、Threads 和新創社群是接觸管道，不是地理位置 / Enter a country or city, or leave the region blank. LinkedIn, Threads and startup communities are outreach channels, not locations.";
export const researchCriteriaSchema = z.object({
  version: z.literal(1), offering: z.string().trim().min(3).max(600), industry: z.string().trim().min(2).max(300),
  region: z.string().trim().max(200), employeeMin: z.number().int().min(1).max(10000000).nullable(),
  employeeMax: z.number().int().min(1).max(10000000).nullable(), exclusions: z.string().trim().max(600), additional: z.string().trim().max(1000),
}).strict().refine(v => v.employeeMin === null || v.employeeMax === null || v.employeeMin <= v.employeeMax, "員工數下限不得超過上限 / Invalid employee range");
export type ResearchCriteria = z.infer<typeof researchCriteriaSchema>;
const source = z.object({ url: z.string().max(2000).refine(publicWebsite), quote: z.string().trim().min(3).max(500) }).strict();
const checkSource = source.extend({ quote: z.string().trim().min(1).max(500) }).refine(
  ({ url, quote }) => quote.length >= 3 || ((campusProfile(url) || socialInnovationProfile(url)) && employeeBounds(quote) !== null),
  { path: ["quote"], message: "Use a substantive quote or the exact employee field from an approved directory" },
);
export const researchCheckSchema = z.object({ key: z.enum(["industry", "market", "employees", "exclusions", "additional"]), status: z.enum(["pass", "unknown", "fail"]), reason: z.string().trim().min(1).max(500), source: checkSource.nullable() }).strict();
export const researchDetailSchema = z.object({ classification: z.enum(["qualified", "needs_confirmation"]), checks: researchCheckSchema.array().max(5), opening: z.string().max(800), question: z.string().max(500), draft: z.string().max(2000) });
export const extractedCompanySchema = z.object({
  name: z.string().trim().min(2).max(200), website: z.string().max(2000).refine(publicWebsite), countrySource: source,
  checks: researchCheckSchema.array().max(5), employeeRange: z.object({ min: z.number().int().positive(), max: z.number().int().positive() }).nullable(),
  contactUrl: z.string().max(2000).refine(publicWebsite).nullable(), email: z.email().nullable(),
  opening: z.string().max(800), question: z.string().max(500), draft: z.string().max(2000),
}).strict();
export const extractionSchema = z.object({ companies: extractedCompanySchema.array().max(20) }).strict();
export type ExtractedCompany = z.infer<typeof extractedCompanySchema>;
export const requiredChecks = (c: ResearchCriteria) => ["industry", "market", ...(c.employeeMin !== null || c.employeeMax !== null ? ["employees"] : []), ...(c.exclusions ? ["exclusions"] : []), ...(c.additional ? ["additional"] : [])] as ResearchDetailKey[];
type ResearchDetailKey = z.infer<typeof researchCheckSchema>["key"];
export function researchQualified(company: { research?: z.infer<typeof researchDetailSchema> }) { return company.research?.classification === "qualified"; }

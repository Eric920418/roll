import { researchProvider } from "./research-contract";
export { researchProvider };
export const researchModel = "claude-haiku-5-5";
export const researchExtractionModel = "claude-sonnet-5-5";
export const researchOrderCap = 3_000_000;
export const researchMonthlyCap = 30_000_000;
export const researchTarget = 500_000;
export const researchSearchReserve = 1_600_000;
export const researchExtractionReserve = 250_000;
export function researchSelected() { return process.env.PROSPECT_SEARCH_PROVIDER === researchProvider; }
export function legacySubmissionsDisabled() { return process.env.PROSPECT_SEARCH_PROVIDER !== undefined; }
export function researchEnabled(userId?: string) {
  const allowed = process.env.PROSPECT_AI_QA_USERS?.split(",").map(v => v.trim()).filter(Boolean);
  return Boolean(researchSelected() && process.env.ANTHROPIC_API_KEY && (!allowed?.length || userId && allowed.includes(userId)));
}

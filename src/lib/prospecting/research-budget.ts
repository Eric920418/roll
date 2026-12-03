import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { anthropicOptions } from "@/lib/ai/anthropic-options";
import { backupRequest } from "./backup";
import { ProspectingError, utcPeriod } from "./schema";
import { researchModel, researchExtractionModel, researchMonthlyCap, researchOrderCap, researchSearchReserve, researchExtractionReserve } from "./research-config";
export type ResearchCheckpoint = { phase?: string; inFlight?: string | null; calls?: Record<string, { content: unknown[]; costMicros: number; model?: string; requestId?: string }>; [key: string]: unknown };
type DB = Prisma.TransactionClient;
const j = (v: unknown) => JSON.parse(JSON.stringify(v)) as Prisma.InputJsonValue;
export async function researchBudget(tx: DB = prisma as unknown as DB, period = utcPeriod()) {
  const rows = await tx.prospectingResearchSpend.findMany({ where: { period }, select: { costMicros: true, heldMicros: true, state: true } });
  const start = new Date(`${period}-01T00:00:00Z`), end = new Date(start); end.setUTCMonth(end.getUTCMonth() + 1);
  const old = await tx.prospectingOrder.findMany({ where: { createdAt: { gte: start, lt: end }, providerRequest: { path: ["provider"], equals: "anthropic_backup" } }, select: { providerRequest: true } });
  const archive = await tx.setting.findUnique({ where: { key: "prospecting.ai-backup.validation" } });
  if (archive && !Array.isArray(archive.value)) throw new ProspectingError("歷史 AI 費用紀錄異常 / Invalid historical AI spend", 503, "research_budget_invalid");
  const historical = [...old.map(o => o.providerRequest), ...((archive?.value || []) as unknown[]).map(v => (v as { request?: unknown })?.request)].reduce<number>((sum, value) => {
    const r = backupRequest(value);
    if (!r) throw new ProspectingError("歷史 AI 費用紀錄異常 / Invalid historical AI spend", 503, "research_budget_invalid");
    return sum + (r.campaign.slice(0, 7) === period ? r.costMicros : 0);
  }, 0);
  const spent = historical + rows.reduce((n, r) => n + r.costMicros, 0);
  const held = rows.reduce((n, r) => n + Math.max(0, r.heldMicros - r.costMicros), 0);
  return { period, spentMicros: spent, heldMicros: held, remainingMicros: Math.max(0, researchMonthlyCap - spent - held), monthlyCapMicros: researchMonthlyCap, orderCapMicros: researchOrderCap, unknown: rows.filter(r => r.state === "unknown").length };
}
export async function reserveResearch(tx: DB, orderId: string, period: string) {
  await tx.$queryRaw`SELECT pg_advisory_xact_lock(537291736)::text`;
  const budget = await researchBudget(tx, period);
  if (budget.remainingMicros < researchOrderCap) throw new ProspectingError("AI 搜尋本月安全預算不足，未扣點 / Monthly AI research budget unavailable; no points charged", 429, "research_budget_limit");
  await tx.prospectingResearchSpend.create({ data: { orderId, period, heldMicros: researchOrderCap, checkpoint: { phase: "search1", calls: {} } } });
}
export async function researchCheckpoint(orderId: string) {
  const row = await prisma.prospectingResearchSpend.findUniqueOrThrow({ where: { orderId } });
  return { row, checkpoint: (row.checkpoint || {}) as ResearchCheckpoint };
}
async function owner(tx: DB, orderId: string, token: string) {
  const rows = await tx.$queryRaw`SELECT "id" FROM "ProspectingOrder" WHERE "id"=${orderId} AND "leaseToken"=${token} FOR UPDATE` as unknown[];
  if (!rows.length) throw new ProspectingError("搜尋處理權已變更 / Research lease changed", 409, "lease_changed");
}
export async function saveResearchCheckpoint(orderId: string, token: string, patch: ResearchCheckpoint) {
  return prisma.$transaction(async raw => {
    const tx = raw as unknown as DB;
    await owner(tx, orderId, token);
    const { checkpoint } = await researchCheckpointTx(tx, orderId);
    if (patch.phase) {
      const order = await tx.prospectingOrder.findUniqueOrThrow({ where: { id: orderId } });
      await tx.prospectingOrder.update({ where: { id: orderId }, data: { providerRequest: j({ ...(order.providerRequest as object), stage: patch.phase }) } });
    }
    return tx.prospectingResearchSpend.update({ where: { orderId }, data: { checkpoint: j({ ...checkpoint, ...patch }) } });
  });
}
async function researchCheckpointTx(tx: DB, orderId: string) {
  const row = await tx.prospectingResearchSpend.findUniqueOrThrow({ where: { orderId } });
  return { row, checkpoint: (row.checkpoint || {}) as ResearchCheckpoint };
}
export function researchUsageCost(usage: Anthropic.Usage, model = researchModel) {
  const values = [usage.input_tokens, usage.output_tokens, usage.cache_creation_input_tokens || 0, usage.cache_read_input_tokens || 0, usage.server_tool_use?.web_search_requests || 0];
  if (values.some(v => !Number.isSafeInteger(v) || v < 0)) throw new ProspectingError("AI 用量無法確認，不自動重送 / AI usage unconfirmed; no automatic retry", 503, "research_usage_unknown");
  const long = values[0] + values[2] + values[3] > 100000;
  const sonnet = model === researchExtractionModel;
  return Math.ceil((values[0] + values[2] * 2 + values[3]) * (sonnet ? 2 : long ? .5 : .1) + values[1] * (sonnet ? 10 : long ? 2.5 : .5) + values[4] * 10000);
}
export async function paidResearchCall(orderId: string, token: string, stage: string, params: Anthropic.MessageCreateParamsNonStreaming) {
  const search = params.tools?.some(t => t.type === "web_search_20250305");
  // Two searches have at most three model contexts. Reserve 3M input tokens at the
  // long-context rate, bounded outputs and tool fees, rounded up. No caching/thinking.
  // Sonnet extraction has no server search: <=80K input + <=8K output is <=$0.24.
  const model = search ? researchModel : researchExtractionModel;
  const bound = search ? researchSearchReserve : researchExtractionReserve;
  const admitted = await prisma.$transaction(async raw => {
    const tx = raw as unknown as DB;
    await owner(tx, orderId, token);
    const { row, checkpoint } = await researchCheckpointTx(tx, orderId);
    const saved = checkpoint.calls?.[stage]; if (saved) return { saved };
    if (row.period !== utcPeriod()) throw new ProspectingError("搜尋已跨 UTC 月，停止追加 AI 呼叫；原預扣退回 / Search crossed a UTC month; no additional AI calls, member hold returned", 409, "research_period_changed");
    if (checkpoint.inFlight || row.state === "unknown") throw new ProspectingError("前次 AI 呼叫結果不明，不重送；會員預扣退回 / Previous AI call unconfirmed; no retry, member hold returned", 503, "research_interrupted");
    if (row.costMicros + bound > researchOrderCap) throw new ProspectingError("本筆 AI 安全預算不足，停止補查 / Per-order research budget reached; further research stopped", 429, "research_order_budget");
    await tx.prospectingResearchSpend.update({ where: { orderId }, data: { state: "running", checkpoint: j({ ...checkpoint, inFlight: stage }) } });
    return { saved: null };
  });
  if (admitted.saved) return admitted.saved;
  let dispatched = false;
  try {
    const client = new Anthropic(anthropicOptions({ timeout: search ? 65000 : 85000, maxRetries: 0 }));
    // SDK 0.110 predates Sonnet 5.5's between_tools type. The current wire
    // contract rejects disabled/forced tool use; validate the same configuration
    // through the free count endpoint before dispatching generation.
    const thinking = (search ? { type: "disabled" } : { type: "between_tools" }) as Anthropic.ThinkingConfigParam;
    const output_config = { ...params.output_config, effort: "medium" as const };
    const counted = await client.messages.countTokens({ model, messages: params.messages, system: params.system, tools: params.tools, tool_choice: params.tool_choice, thinking, output_config }, { timeout: 10000 });
    if (!Number.isSafeInteger(counted.input_tokens) || counted.input_tokens < 0 || counted.input_tokens > 80000) throw new ProspectingError("研究輸入超過安全大小 / Research input exceeds safe token size", 400, "research_input_limit");
    dispatched = true;
    const response = await client.messages.create({ ...params, max_tokens: Math.min(params.max_tokens, 8000), model, thinking, output_config });
    if (!response.usage || search && !Number.isInteger(response.usage.server_tool_use?.web_search_requests)) throw new Error("Missing usage");
    const cost = researchUsageCost(response.usage, model);
    // Persist only tool input/citations/URLs needed by this workflow, never API credentials.
    const content = response.content.flatMap<unknown>(b => b.type === "tool_use" || b.type === "server_tool_use" ? [{ type: b.type, name: b.name, input: b.input }] : b.type === "web_search_tool_result" && Array.isArray(b.content) ? [{ type: b.type, urls: b.content.map(c => c.url) }] : b.type === "text" ? [{ type: b.type, urls: (b.citations || []).flatMap(c => c.type === "web_search_result_location" ? [c.url] : []) }] : []);
    const saved = { content, costMicros: cost, model, requestId: response._request_id || undefined };
    await prisma.$transaction(async raw => {
    const tx = raw as unknown as DB;
      await owner(tx, orderId, token);
      const { row, checkpoint } = await researchCheckpointTx(tx, orderId);
      if (checkpoint.inFlight !== stage) throw new Error("Research checkpoint changed");
      await tx.prospectingResearchSpend.update({ where: { orderId }, data: { costMicros: row.costMicros + cost, checkpoint: j({ ...checkpoint, inFlight: null, calls: { ...checkpoint.calls, [stage]: saved } }) } });
    });
    await prisma.prospectingOrder.updateMany({ where: { id: orderId, leaseToken: token }, data: { providerRequestId: response._request_id || null } });
    return saved;
  } catch (error) {
    const e = error as { status?: number; requestID?: string; error?: { error?: { type?: string; message?: string } } };
    const type = e.error?.error?.type, raw = e.error?.error?.message;
    const detail = typeof raw === "string" ? raw.replace(/sk-ant-[\w-]+/g, "[redacted]").replace(/postgres(?:ql)?:\/\/[^\s"']+/g, "[database URL redacted]").slice(0, 1500) : "";
    const requestId = typeof e.requestID === "string" && /^[\w-]{1,150}$/.test(e.requestID) ? e.requestID : undefined;
    // An explicit invalid-request response is a pre-generation rejection. A
    // timeout/transport error remains unknown and retains the full platform hold.
    const rejected = e.status === 400 && type === "invalid_request_error";
    await saveResearchCheckpoint(orderId, token, { failure: { stage, status: e.status, type, detail, requestId }, ...(!dispatched || rejected ? { inFlight: null } : {}) });
    if (dispatched && !rejected) await prisma.prospectingResearchSpend.updateMany({ where: { orderId, state: "running" }, data: { state: "unknown" } });
    if (requestId) await prisma.prospectingOrder.updateMany({ where: { id: orderId, leaseToken: token }, data: { providerRequestId: requestId } });
    throw new ProspectingError(`AI 搜尋未完成${e.status ? `（HTTP ${e.status}）` : ""}${detail ? `：${detail}` : ""}，不自動重送；會員預扣退回 / AI research failed; no automatic retry, member hold returned`, 503, "research_call_unconfirmed");
  }
}
export async function finishResearchSpend(tx: DB, orderId: string, cancelled = false) {
  const row = await tx.prospectingResearchSpend.findUniqueOrThrow({ where: { orderId } });
  const checkpoint = (row.checkpoint || {}) as ResearchCheckpoint;
  if (row.state === "unknown" || checkpoint.inFlight) return;
  await tx.prospectingResearchSpend.update({ where: { orderId }, data: { state: cancelled ? "cancelled" : "settled", heldMicros: 0 } });
}

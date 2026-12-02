import { researchRequest, researchTick, recheckResearch } from "./research";
import { researchSelected, legacySubmissionsDisabled } from "./research-config";
import { finishResearchSpend, researchCheckpoint } from "./research-budget";
import { researchQualified } from "./research-contract";
import "server-only";
import { resourceFee, settleTokens } from "@/lib/tokens/service";
import { expireTokens } from "@/lib/tokens/expiry";
import { randomUUID } from "node:crypto";
import { Prisma, type ProspectingOrder } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, MINUTE_MS, HOUR_MS } from "@/lib/rate-limit";
import { configured, icpResponse, OmradeError, omradeRequest, orderResponse } from "./client";
import { activeOrderStatuses, ProspectingError, uniqueProspects, usesQualifiedOnly, type PublicProspect } from "./schema";
import { eligibility, exclusions, getProspectOrder, hash, json, lockMember } from "./service";
import { verifyCompany } from "./contact";
import { backupEnabled, backupProvider, backupRequest, backupOrders, backupUsage, backupBudgetMicros, backupHoldMicros, backupResultSchema, researchBackup, groundedBackupCandidates } from "./backup";
const leaseMs = 300000;
const failureMessages: Record<string, string> = {
  insufficient_matches: "供應商無法找到足額且符合條件的新公司 / Provider could not find enough qualifying new companies",
  no_matches: "供應商找不到符合條件的新公司 / Provider found no qualifying new companies",
  research_timeout: "供應商搜尋逾時 / Provider research timed out",
  research_unavailable: "供應商搜尋服務暫時不可用 / Provider research is unavailable",
  research_failed: "供應商搜尋失敗 / Provider research failed",
  provider_outcome_unknown: "供應商無法確認搜尋結果 / Provider could not confirm research results",
  org_suspended: "供應商組織已暫停，請聯絡管理員 / Provider organization is suspended; contact administrator",
  admin_cancelled: "訂單已由供應商管理員取消 / Order was cancelled by the provider administrator",
};
async function limitedRequest(path: string, body?: unknown, key?: string) {
  const limit = await checkRateLimit("omrade:http", 60, MINUTE_MS);
  if (!limit.ok) throw new OmradeError(429, "provider_limit", Math.ceil(limit.retryAfterMs / 1000));
  return omradeRequest(path, body, key);
}
async function ownedUpdate(id: string, token: string, data: Prisma.ProspectingOrderUpdateManyMutationInput) {
  const saved = await prisma.prospectingOrder.updateMany({ where: { id, leaseToken: token }, data });
  if (!saved.count) throw new ProspectingError("訂單由另一處理程序接手，請重新讀取 / Order processing lease changed; reload", 409, "lease_changed");
}
async function completeCheck(order: ProspectingOrder, token: string) {
  if (researchRequest(order.providerRequest)) { await completeResearch(order, token, await recheckResearch(order), true); return; }
  const backup = Boolean(backupRequest(order.providerRequest));
  const pending = order.providerResult as { raw?: unknown; urls?: string[] } | null;
  if (backup && pending?.raw && pending.urls) {
    const providerResult = json({ provider: backupProvider, raw: pending.raw, urls: pending.urls, companies: await groundedBackupCandidates(pending.raw, pending.urls, order.country) });
    await ownedUpdate(order.id, token, { providerResult }); order = await prisma.prospectingOrder.findUniqueOrThrow({ where: { id: order.id } });
  }
  const response = backup ? backupResultSchema.parse(order.providerResult) : orderResponse.parse(order.providerResult);
  const companies: PublicProspect[] = [], rejections: Record<string, number> = {};
  // At most two company checks in parallel; each source read has its own strict network budget.
  for (let offset = 0; offset < response.companies.length; offset += 2) {
    const group = await Promise.all(response.companies.slice(offset, offset + 2).map(c => verifyCompany(c, order.country)));
    for (const value of group) { if (value.company) companies.push(value.company); else rejections[value.rejection || "invalid_fields"] = (rejections[value.rejection || "invalid_fields"] || 0) + 1; }
  }
  return prisma.$transaction(async raw => {
    const tx = raw as unknown as Prisma.TransactionClient;
    await lockMember(tx, order.userId);
    const fresh = await tx.prospectingOrder.findUniqueOrThrow({ where: { id: order.id } });
    if (fresh.leaseToken !== token) throw new ProspectingError("訂單處理權已變更 / Processing lease changed", 409, "lease_changed");
    const context = await exclusions(order.userId, tx), fee = await resourceFee(tx, "search", order.id);
    const frozen = (fee?.metadata as { exclusions?: string[] } | undefined)?.exclusions;
    const eligible = uniqueProspects(companies, fresh.checkedAt ? frozen || context.names : [...(frozen || []), ...context.names]).slice(0, order.count);
    if (fee) await settleTokens(tx, fee.id, eligible.length === order.count ? "capture" : "refund", eligible.length === order.count ? "五家新公司已核對交付 / Five new companies verified and delivered" : "合格交付不足，原預扣 Token 退回 / Insufficient verified delivery; original Token hold returned", true);
    if (eligible.length < companies.length) rejections.known_or_duplicate = companies.length - eligible.length;
    const grant = await tx.prospectingTrialGrant.findUnique({ where: { userId: order.userId } });
    if (order.poc && eligible.length && (!fee || eligible.length === order.count) && !grant) await tx.prospectingTrialGrant.create({ data: { userId: order.userId, orderId: order.id } });
    await tx.prospectingOrder.update({ where: { id: order.id }, data: { result: json(eligible), rejections, checkedAt: new Date(), status: backup && !eligible.length ? "failed" : "completed", ...(backup ? { reservedCount: 0, deliveredCount: eligible.length, deliveredAt: eligible.length ? new Date() : null } : {}), leaseToken: null, leaseUntil: null, failureCode: fee && eligible.length < order.count ? "delivery_refunded" : null, failureMessage: fee && eligible.length < order.count ? "合格公司不足，原預扣 Token 已退回；重新搜尋前請核對報價 / Insufficient verified companies; original Token hold returned. Check pricing before a replacement search" : null } });
    return eligible.length;
  }, { timeout: 15000 });
}
async function acceptResponse(order: ProspectingOrder, token: string, payload: unknown, retryAfter: number, requestId?: string) {
  const parsed = orderResponse.safeParse(payload);
  if (!parsed.success) throw new OmradeError(503, "provider_invalid_response", 60, requestId);
  const data = parsed.data;
  const qualifiedOnly = usesQualifiedOnly(order.providerRequest);
  const failure = data.failure?.code && Object.hasOwn(failureMessages, data.failure.code) ? data.failure.code : null;
  const failureMessage = failure === "insufficient_matches" && qualifiedOnly
    ? "供應商找不到符合條件的新公司 / Provider found no qualifying new companies"
    : failure ? failureMessages[failure] : "供應商未交付公司 / Provider delivered no companies";
  if (data.requested_count !== order.count || data.icp_id !== order.omradeIcpId || data.icp_version !== order.omradeIcpVersion || (data.qualified_only !== undefined && data.qualified_only !== qualifiedOnly) || (order.providerOrderId && data.order_id !== order.providerOrderId) || data.billing.period !== new Date(data.created_at).toISOString().slice(0, 7) ||
    (data.status === "completed" && (data.delivered_count < 1 || data.delivered_count > order.count || (!qualifiedOnly && data.delivered_count !== order.count) || data.companies.length !== data.delivered_count || data.billing.free_companies !== data.delivered_count || !data.delivered_at)) ||
    (data.status !== "completed" && (data.delivered_count !== 0 || data.companies.length !== 0 || data.billing.free_companies !== 0 || data.delivered_at !== null))) throw new OmradeError(503, "provider_contract", 60, requestId);
  await prisma.$transaction(async raw => {
    const tx = raw as unknown as Prisma.TransactionClient;
    await lockMember(tx, order.userId);
    const uncertain = data.status === "failed" && (!failure || failure === "provider_outcome_unknown");
    const saved = await tx.prospectingOrder.updateMany({ where: { id: order.id, leaseToken: token }, data: {
      providerOrderId: data.order_id, providerResult: json(payload), providerRequestId: requestId || null, acceptedAt: new Date(data.created_at), period: data.billing.period,
      deliveredAt: data.delivered_at ? new Date(data.delivered_at) : null, deliveredCount: data.delivered_count,
      reservedCount: data.status === "completed" || data.status === "failed" && !uncertain ? 0 : order.count,
      status: uncertain ? "reconciling" : data.status === "completed" ? "checking" : data.status,
      failureCode: data.status === "failed" ? failure ? `provider_${failure}` : "provider_failed" : null,
      failureMessage: uncertain ? "供應商結果不明，原單與 Token 預扣保留對帳 / Provider outcome unknown; original order and Token hold retained for reconciliation" : data.status === "failed" ? `${failureMessage}。未扣公司額度或收費，預留量已釋放 / No companies charged; reservation released` : null,
      nextAttemptAt: new Date(Date.now() + Math.max(15, retryAfter) * 1000),
    } });
    if (!saved.count) throw new ProspectingError("處理權已變更 / Processing lease changed", 409, "lease_changed");
    if (data.status === "failed" && !uncertain) {
      const fee = await resourceFee(tx, "search", order.id);
      if (fee) await settleTokens(tx, fee.id, "refund", "供應商確認未交付 / Provider confirmed no delivery", true);
    }
  });
  return data.status === "completed";
}
async function submitGate(order: ProspectingOrder, token: string) {
  await prisma.$transaction(async raw => {
    const tx = raw as unknown as Prisma.TransactionClient;
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(537291734)::text`;
    const fresh = await tx.prospectingOrder.findUniqueOrThrow({ where: { id: order.id } });
    if (fresh.leaseToken !== token) throw new ProspectingError("處理權已變更 / Processing lease changed", 409, "lease_changed");
    if (fresh.submittedAt) {
      if (Date.now() - fresh.submittedAt.getTime() >= 86400000) throw new ProspectingError("已停止重送逾日的未確認訂單，保留預扣供管理員對帳 / Unconfirmed order is over a day old; resubmission stopped and hold retained for reconciliation", 409, "reconciliation_required", 3600);
      return;
    }
    const fee = await resourceFee(tx, "search", order.id);
    if (fee && fee.expiresAt <= new Date()) throw new ProspectingError("搜尋預扣已逾期，尚未送出 / Search hold expired before submission", 403, "hold_expired");
    const rights = await eligibility(order.userId, tx);
    if (!rights.canSearch || (order.poc && !rights.poc)) throw new ProspectingError("搜尋權限或 POC 資格已變更，尚未下單 / Search access or POC eligibility changed; order was not submitted", 403, "access_changed");
    const pending = await tx.prospectingOrder.count({ where: { id: { not: order.id }, submittedAt: { not: null }, status: { in: ["pending", "queued", "running", "reconciling"] } } });
    if (pending >= 5) throw new OmradeError(429, "queue_full", 60);
    const recent = await tx.prospectingOrder.count({ where: { submittedAt: { gte: new Date(Date.now() - HOUR_MS) } } });
    if (recent >= 10) throw new OmradeError(429, "hourly_orders", 300);
    const limit = await checkRateLimit("omrade:orders", 10, HOUR_MS, false, tx);
    if (!limit.ok) throw new OmradeError(429, "hourly_orders", Math.ceil(limit.retryAfterMs / 1000));
    await tx.prospectingOrder.update({ where: { id: order.id }, data: { submittedAt: new Date() } });
  }, { timeout: 15000 });
}
async function processBackup(order: ProspectingOrder, token: string) {
  const request = backupRequest(order.providerRequest)!;
  if (order.submittedAt) throw new ProspectingError("前次 AI 呼叫已送出但結果未保存；為避免重複費用不自動重試，預扣 Token 退回 / Previous AI request was sent but no result was saved; no paid retry, Token hold returned", 503, "backup_interrupted");
  if (!backupEnabled()) throw new ProspectingError("臨時 AI 搜尋已結束，未送出，Token 預扣退回 / Temporary AI search has ended; not submitted, Token hold returned", 503, "backup_expired");
  const started = await prisma.$transaction(async raw => {
    const tx = raw as unknown as Prisma.TransactionClient;
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(537291736)::text`;
    const busy = await tx.prospectingOrder.findFirst({ where: { id: { not: order.id }, status: "running", providerRequest: { path: ["provider"], equals: backupProvider }, leaseUntil: { gt: new Date() } } });
    if (busy) return false;
    const rights = await eligibility(order.userId, tx);
    if (!rights.canSearch || order.poc && !rights.poc) throw new ProspectingError("搜尋資格已變更，未送出 / Search access changed; not submitted", 403, "access_changed");
    if (backupUsage(await backupOrders(tx)).committedMicros + backupHoldMicros > backupBudgetMicros) throw new ProspectingError("安全預算不足，未送出，Token 預扣退回 / Safety budget unavailable; not submitted, Token hold returned", 429, "backup_budget_limit");
    const saved = await tx.prospectingOrder.updateMany({ where: { id: order.id, leaseToken: token, submittedAt: null }, data: { status: "running", submittedAt: new Date(), acceptedAt: new Date(), providerRequest: json({ ...request, costMicros: backupHoldMicros }) } });
    if (!saved.count) throw new ProspectingError("搜尋處理權已變更，未重送 / Processing lease changed; not resubmitted", 409, "lease_changed");
    return true;
  });
  if (!started) { await ownedUpdate(order.id, token, { nextAttemptAt: new Date(Date.now() + 30000) }); return false; }
  const definition = order.audienceRequest as { definition: { exclude_domains: string[] } };
  const research = await researchBackup(order.description, order.country, definition.definition.exclude_domains, async (usedMicros, requestId) => {
    await ownedUpdate(order.id, token, { providerRequest: json({ ...request, costMicros: backupHoldMicros, usedMicros }), providerRequestId: requestId || null });
  });
  // Persist the paid result before doing any network verification; a lease retry never repeats research.
  await ownedUpdate(order.id, token, { status: "checking", providerRequest: json({ ...request, costMicros: research.costMicros }), providerResult: json({ provider: backupProvider, raw: research.raw, urls: research.urls, diagnostics: research.diagnostics, companies: [] }) });
  return false;
}
type ResearchDelivery = {
  companies: PublicProspect[];
  rejections: Record<string, number>;
  raw?: unknown;
  pages?: unknown;
  warning?: ProspectingError;
};
async function completeResearch(order: ProspectingOrder, token: string, result: ResearchDelivery, recheck = false) {
  await prisma.$transaction(async raw => {
    const tx = raw as unknown as Prisma.TransactionClient;
    await lockMember(tx, order.userId);
    const fresh = await tx.prospectingOrder.findUniqueOrThrow({ where: { id: order.id } });
    if (fresh.leaseToken !== token) throw new ProspectingError("搜尋處理權已變更 / Research lease changed", 409, "lease_changed");
    const fee = await resourceFee(tx, "search", order.id), context = await exclusions(order.userId, tx);
    const frozen = (fee?.metadata as { exclusions?: string[] } | undefined)?.exclusions || [];
    const companies = uniqueProspects(result.companies, recheck ? frozen : [...frozen, ...context.names]).sort((a,b) => Number(researchQualified(b)) - Number(researchQualified(a))).slice(0, order.count);
    const qualified = companies.filter(researchQualified).length;
    // Rechecks never change a historical financial decision or consume a POC again.
    if (!recheck && fee) await settleTokens(tx, fee.id, qualified === order.count ? "capture" : "refund", qualified === order.count ? "五家條件與聯絡來源均符合 / Five companies fully verified" : "完全符合不足五家，原預扣退回 / Fewer than five fully qualified; hold returned", true);
    if (!recheck && order.poc && qualified === order.count && !await tx.prospectingTrialGrant.findUnique({ where: { userId: order.userId } })) await tx.prospectingTrialGrant.create({ data: { userId: order.userId, orderId: order.id } });
    await tx.prospectingOrder.update({ where: { id: order.id }, data: { result: json(companies), rejections: json(result.rejections), status: companies.length || recheck ? "completed" : "failed", checkedAt: new Date(), ...(!recheck ? { reservedCount: 0, deliveredCount: companies.length, deliveredAt: companies.length ? new Date() : null, providerResult: json({ provider: "anthropic_research", raw: result.raw, pages: result.pages }) } : {}),
      failureCode: result.warning?.code ?? (!recheck && qualified < order.count ? "delivery_refunded" : fresh.failureCode),
      failureMessage: result.warning?.message ?? (!recheck && qualified < order.count ? "完全符合不足五家，會員預扣已退回；待確認名單保留 / Fewer than five fully qualified; member hold returned, unconfirmed leads retained" : fresh.failureMessage),
    } });
    if (!recheck) await finishResearchSpend(tx, order.id);
  });
}
async function processOrder(order: ProspectingOrder, token: string) {
  if (researchRequest(order.providerRequest)) {
    const rights = await eligibility(order.userId);
    if (!rights.canSearch || order.poc && !rights.poc) throw new ProspectingError("搜尋資格已變更 / Research access changed", 403, "access_changed");
    const result = await researchTick(order, token);
    if (result) await completeResearch(order, token, result);
    else await ownedUpdate(order.id, token, { status: "running", acceptedAt: order.acceptedAt || new Date(), nextAttemptAt: new Date(Date.now() + 1000) });
    // The worker's deadline and seen IDs bound the batch: a pending phase may
    // allow another member's order, never a second phase of this same order.
    return Boolean(result);
  }
  if (legacySubmissionsDisabled() && !backupRequest(order.providerRequest) && !order.providerOrderId && order.status !== "checking") {
    if (order.submittedAt) throw new ProspectingError("Omrade 已停止新單；先前送出結果不明，保留原單與預扣供管理員核對，不重送 / Omrade retired; previous submission unconfirmed, original order and hold retained for reconciliation, no resubmission", 503, "retired_order_unconfirmed", 3600);
    throw new ProspectingError("Omrade 已停止新單；原預扣退回 / Omrade submissions retired; hold returned", 400, "provider_retired");
  }
  if (order.status === "checking") { await completeCheck(order, token); return true; }
  if (backupRequest(order.providerRequest)) return processBackup(order, token);
  if (!order.omradeIcpId || !order.omradeIcpVersion) {
    const audience = await limitedRequest(order.audienceParentId ? `/icps/${order.audienceParentId}/versions` : "/icps", order.audienceRequest, order.audienceKey);
    const parsed = icpResponse.safeParse(audience.data); if (!parsed.success) throw new OmradeError(503, "provider_invalid_response", 60, audience.requestId);
    const icp = parsed.data, definition = (order.audienceRequest as { definition: unknown }).definition;
    await prisma.$transaction(async raw => {
    const tx = raw as unknown as Prisma.TransactionClient;
      await tx.prospectingOrder.updateMany({ where: { id: order.id, leaseToken: token }, data: { omradeIcpId: icp.icp_id, omradeIcpVersion: icp.version, providerRequestId: audience.requestId } });
      await tx.prospectingWorkspace.updateMany({ where: { userId: order.userId, country: order.country, description: order.description }, data: { omradeIcpId: icp.icp_id, omradeIcpVersion: icp.version, audienceHash: hash(definition) } });
    });
    order = await prisma.prospectingOrder.findUniqueOrThrow({ where: { id: order.id } });
  }
  let response;
  if (order.providerOrderId) response = await limitedRequest(`/orders/${order.providerOrderId}`);
  else {
    if (!order.providerRequest) {
      const body = { icp_id: order.omradeIcpId, icp_version: order.omradeIcpVersion, count: order.count, qualified_only: true, max_charge_cents: 0 };
      await ownedUpdate(order.id, token, { providerRequest: json(body) }); order = { ...order, providerRequest: body as Prisma.JsonValue };
    }
    await submitGate(order, token);
    response = await limitedRequest("/orders", order.providerRequest, order.orderKey);
  }
  const checking = await acceptResponse(order, token, response.data, response.retryAfter, response.requestId);
  if (checking) { await completeCheck(await prisma.prospectingOrder.findUniqueOrThrow({ where: { id: order.id } }), token); return true; }
  return false;
}
async function failedAttempt(order: ProspectingOrder, token: string, error: unknown) {
  const fresh = await prisma.prospectingOrder.findUnique({ where: { id: order.id } });
  if (!fresh || fresh.leaseToken !== token) return;
  const known = error instanceof ProspectingError, provider = error instanceof OmradeError;
  // Only an explicit rejection before acceptance releases a reservation. Never recreate an uncertain operation.
  const research = researchRequest(fresh.providerRequest);
  const backup = Boolean(backupRequest(fresh.providerRequest));
  if (research && known && error.code === "research_call_unconfirmed") {
    const { checkpoint } = await researchCheckpoint(order.id);
    const verified = checkpoint.accepted as PublicProspect[] | undefined;
    if (checkpoint.phase?.endsWith("2") && verified?.length) {
      await completeResearch(fresh, token, {
        companies: verified,
        rejections: (checkpoint.rejections || {}) as Record<string, number>,
        raw: (checkpoint.raw1 as { companies?: unknown })?.companies || [],
        pages: checkpoint.pages1 || [],
        warning: error,
      });
      return;
    }
  }
  const definite = research || backup && fresh.status !== "checking" || !fresh.providerOrderId && known && [400, 401, 402, 403, 404].includes(error.status);
  const delayed = Date.now() - (fresh.submittedAt || fresh.createdAt).getTime() > 40 * MINUTE_MS;
  const retry = Math.max(15, known ? error.retryAfter : 60, Math.min(300, 15 * 2 ** Math.min(fresh.attempts, 4)));
  const message = research ? known ? error.message : "AI 研究未完成，不自動重送；會員預扣退回 / AI research incomplete; no automatic retry, hold returned" : backup ? known ? error.message : "AI 搜尋未完成，沒有自動重試；Token 預扣退回。若是連線或供應商問題請聯絡平台 / AI search did not complete; no automatic retry. Token hold returned; contact support for connection or provider issues" : known ? error.message : "搜尋暫時無法確認，原訂單及預留量保留，系統會重試 / Search unconfirmed; original order and reservation retained for retry";
  await prisma.$transaction(async raw => {
    const tx = raw as unknown as Prisma.TransactionClient;
    await lockMember(tx, order.userId);
    const owned = await tx.prospectingOrder.findUniqueOrThrow({ where: { id: order.id } });
    if (owned.leaseToken !== token) return;
  await tx.prospectingOrder.updateMany({ where: { id: order.id, leaseToken: token }, data: { status: definite ? "failed" : known && error.code === "retired_order_unconfirmed" ? "reconciling" : fresh.status === "checking" ? "checking" : delayed ? "reconciling" : fresh.status,
    ...(definite ? { reservedCount: 0 } : {}), failureCode: known ? error.code : "processing_unconfirmed", failureMessage: message,
    ...(provider && error.requestId ? { providerRequestId: error.requestId } : {}), nextAttemptAt: new Date(Date.now() + retry * 1000) } });
    if (definite && research) await finishResearchSpend(tx, order.id, true);
    if (definite) { const fee = await resourceFee(tx, "search", order.id); if (fee) await settleTokens(tx, fee.id, "refund", "搜尋確定未送出／被拒絕 / Search confirmed unsubmitted or rejected", true); }
  });
  if (definite && provider && error.status === 404 && order.audienceParentId) await prisma.prospectingWorkspace.updateMany({ where: { userId: order.userId, omradeIcpId: order.audienceParentId }, data: { omradeIcpId: null, omradeIcpVersion: null, audienceHash: null } });
}
export async function runProspecting(userId?: string) {
  await expireTokens(userId);
  const omradeWorker = process.env.OMRADE_WORKER_ENABLED !== "false" && Boolean(process.env.OMRADE_API_KEY);
  if ((process.env.OMRADE_WORKER_ENABLED === "false" || !process.env.OMRADE_API_KEY) && !process.env.PROSPECT_AI_BACKUP_UNTIL && !researchSelected() && !legacySubmissionsDisabled()) return { enabled: false, processed: 0 };
  const enabled = researchSelected() ? Boolean(process.env.ANTHROPIC_API_KEY) : !legacySubmissionsDisabled() && (configured() || backupEnabled()), deadline = Date.now() + 220000; let processed = 0;
  const seen: string[] = [];
  while (processed < 5 && Date.now() < deadline - 150000) {
    const claimed = await prisma.$transaction(async raw => {
    const tx = raw as unknown as Prisma.TransactionClient;
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(537291735)::text`;
      const order = await tx.prospectingOrder.findFirst({ where: { ...(userId ? { userId } : {}), id: { notIn: seen }, status: { in: activeOrderStatuses }, nextAttemptAt: { lte: new Date() }, OR: [{ leaseUntil: null }, { leaseUntil: { lt: new Date() } }], AND: [...(!omradeWorker && !legacySubmissionsDisabled() ? [{ OR: [{ providerRequest: { path: ["provider"], equals: backupProvider } }, { providerRequest: { path: ["provider"], equals: "anthropic_research" } }] }] : []), ...(!enabled ? [{ OR: [{ providerOrderId: { not: null } }, { providerRequest: { path: ["provider"], equals: backupProvider } }, { providerRequest: { path: ["provider"], equals: "anthropic_research" } }, ...(legacySubmissionsDisabled() ? [{ providerOrderId: null }] : [])] }] : [])] }, orderBy: { nextAttemptAt: "asc" } });
      if (!order) return null;
      const token = randomUUID(); await tx.prospectingOrder.update({ where: { id: order.id }, data: { leaseToken: token, leaseUntil: new Date(Date.now() + leaseMs), attempts: { increment: 1 } } });
      return { order, token };
    });
    if (!claimed) break;
    const { order, token } = claimed; seen.push(order.id); processed++;
    let checked = false;
    try { checked = await processOrder(order, token); }
    catch (error) { await failedAttempt(order, token, error); }
    finally { await prisma.prospectingOrder.updateMany({ where: { id: order.id, leaseToken: token }, data: { leaseToken: null, leaseUntil: null } }); }
    if (checked) break;
  }
  return { enabled, processed };
}
export async function recheckProspectOrder(userId: string, id: string) {
  const token = randomUUID();
  const order = await prisma.$transaction(async raw => {
    const tx = raw as unknown as Prisma.TransactionClient;
    await lockMember(tx, userId);
    const order = await tx.prospectingOrder.findFirst({ where: { id, userId } });
    if (!order || order.status !== "completed" || !order.providerResult) throw new ProspectingError("只能核對已交付的本人名單 / Only your completed lists can be rechecked", 404, "not_found");
    if (order.leaseUntil && order.leaseUntil > new Date()) throw new ProspectingError("此名單正在核對 / List check in progress", 409, "order_pending");
    const pending = await tx.prospectingOrder.findFirst({ where: { userId, id: { not: id }, status: { in: activeOrderStatuses } }, select: { id: true } });
    const grant = await tx.prospectingTrialGrant.findUnique({ where: { userId } });
    if (order.poc && (pending || grant && grant.orderId !== id)) throw new ProspectingError("請先查看目前的 POC 名單 / Check your current POC list first", 409, "poc_claimed");
    const rate = await checkRateLimit(`omrade-recheck:${userId}`, 3, HOUR_MS, false, tx);
    if (!rate.ok) throw new ProspectingError("來源核對每小時最多三次 / Contact sources can be rechecked three times per hour", 429, "recheck_limit");
    await tx.prospectingOrder.update({ where: { id }, data: { leaseToken: token, leaseUntil: new Date(Date.now() + leaseMs) } }); return order;
  });
  try { await completeCheck(order, token); return await getProspectOrder(userId, id); }
  finally { await prisma.prospectingOrder.updateMany({ where: { id, leaseToken: token }, data: { leaseToken: null, leaseUntil: null } }); }
}
export async function providerUsage() {
  const usage = await limitedRequest("/usage");
  return z.object({ period: z.string(), free_delivered: z.number(), free_reserved: z.number(), free_available: z.number(), paid_enabled: z.boolean() }).parse(usage.data);
}

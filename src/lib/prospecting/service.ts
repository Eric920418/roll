import { researchProvider, researchCriteriaSchema, researchQualified, worldwideMarket, regionContainsChannel, regionChannelError } from "./research-contract";
import { researchEnabled, legacySubmissionsDisabled, researchModel, researchExtractionModel } from "./research-config";
import { reserveResearch } from "./research-budget";
import { memberTokenQuote } from "@/lib/credits/pricing";
import { invalidateProspectingSchedule } from "@/lib/prospecting/schedule";
import "server-only";
import { grantTokens, reserveTokens, resourceFee, tokenSnapshot } from "@/lib/tokens/service";
import { expireTokens } from "@/lib/tokens/expiry";
import { createHash, randomUUID } from "node:crypto";
import { Prisma, type ProspectingOrder } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { features } from "@/lib/network/access";
import { DISCOVERY_POLICY, discoveryTrialActive, discoveryEvidence } from "@/lib/discovery/policy";
import { readIcp } from "@/lib/icp/schema";
import { configured } from "./client";
import { backupEnabled, backupUntil, backupProvider, backupModel, backupOrders, backupRequest, backupUsage, backupLimit, backupBudgetMicros, backupHoldMicros } from "./backup";
import { activeOrderStatuses, audienceDescription, orderInputSchema, ProspectingError, publicProspectSchema, uniqueProspects, usesQualifiedOnly, utcPeriod } from "./schema";
import type { z } from "zod";
type DB = Prisma.TransactionClient;
export const hash = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
export const json = (value: unknown) => value as Prisma.InputJsonValue;
export async function lockMember(tx: DB, userId: string) {
  const found = await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${userId} FOR UPDATE` as unknown[];
  if (!found.length) throw new ProspectingError("請重新登入 / Please sign in", 401, "unauthorized");
}
export async function eligibility(userId: string, tx: DB = prisma as unknown as DB) {
  const [rights, user, grant, journey] = await Promise.all([features(userId, tx), tx.user.findUnique({ where: { id: userId } }), tx.prospectingTrialGrant.findUnique({ where: { userId } }), tx.discoveryJourney.findUnique({ where: { userId } })]);
  let interviews = 0;
  if (journey) interviews = discoveryEvidence(journey.id, await tx.meetingNote.findMany({ where: { userId, insight: { not: Prisma.DbNull } }, select: { id: true, insight: true, updatedAt: true } })).length;
  const activeTrial = Boolean(user?.trialPlan && user.trialPolicy === DISCOVERY_POLICY && discoveryTrialActive(user));
  const poc = !rights.prospects && activeTrial && !grant && interviews >= 3;
  return { canSearch: rights.prospects || poc, fullAccess: rights.prospects, poc, activeTrial, interviews, claimed: Boolean(grant) };
}
export async function exclusions(userId: string, tx: DB = prisma as unknown as DB, priorOrders = false) {
  const [profile, notes, contacts, deals] = await Promise.all([
    tx.onboardingProfile.findUnique({ where: { userId } }), tx.meetingNote.findMany({ where: { userId }, select: { insight: true } }),
    tx.contact.findMany({ where: { userId }, select: { company: true, notes: true } }), tx.deal.findMany({ where: { userId }, select: { title: true, validation: true } }),
  ]);
  const names = [profile?.companyName || "", profile?.website || "", ...notes.map(n => (n.insight as { company?: unknown } | null)?.company).filter((v): v is string => typeof v === "string"), ...contacts.flatMap(c => [c.company || "", ...(/^(?:Omrade|NOVA AI) public source: /.test(c.notes || "") ? [c.notes?.match(/\nCompany: (https:\/\/\S+)/)?.[1] || ""] : [])]), ...deals.flatMap(d => {
    const v = d.validation as { company?: unknown; prospect?: { name?: unknown; aliases?: unknown; website?: unknown } } | null;
    return [d.title, v?.company, v?.prospect?.name, v?.prospect?.website, ...(Array.isArray(v?.prospect?.aliases) ? v.prospect.aliases : [])].filter((s): s is string => typeof s === "string");
  })].filter(Boolean);
  if (priorOrders) {
    const previous = await tx.prospectingOrder.findMany({ where: { userId, status: "completed" }, select: { result: true } });
    names.push(...previous.flatMap(o => storedCompanies(o).flatMap(c => [c.name, c.website])));
  }
  const domains = [...new Set(names.flatMap(value => { try { const u = new URL(value); return ["http:", "https:"].includes(u.protocol) ? [u.hostname.toLowerCase().replace(/^www\./, "")] : []; } catch { return []; } }))].sort();
  if (domains.length > 1000) throw new ProspectingError("排除網域超過供應商上限，請聯絡管理員 / Too many excluded domains; contact administrator", 409, "exclusion_limit");
  return { profile, names: [...new Set(names)], domains };
}
export function storedCompanies(order: Pick<ProspectingOrder, "result">) {
  const parsed = publicProspectSchema.array().safeParse(order.result); return parsed.success ? parsed.data : [];
}
export function orderView(order: ProspectingOrder, excluded: string[], workspace?: { country: string; description: string; criteria?: unknown } | null) {
  const verified = storedCompanies(order);
  const companies = uniqueProspects(verified, excluded);
  return { provider: (order.providerRequest as { provider?: string } | null)?.provider === researchProvider ? researchProvider : backupRequest(order.providerRequest) ? "anthropic_backup" : "omrade", qualifiedCount: companies.filter(c => c.research ? researchQualified(c) : true).length, pendingCount: companies.filter(c => c.research?.classification === "needs_confirmation").length, qualifiedOnly: usesQualifiedOnly(order.providerRequest), id: order.id, submissionId: order.requestId, country: order.country, description: order.description, requested: order.count, delivered: order.deliveredCount, verified: verified.length, usable: companies.length, status: order.status, poc: order.poc, period: order.period,
    researchStage: (order.providerRequest as { stage?: string } | null)?.stage || null,
    createdAt: order.createdAt.toISOString(), checkedAt: order.checkedAt?.toISOString() || null, nextAttemptAt: order.nextAttemptAt.toISOString(),
    needsRecheck: !order.checkedAt || Date.now() - order.checkedAt.getTime() >= 86400000,
    stale: !order.checkedAt || Date.now() - order.checkedAt.getTime() >= 86400000 || Boolean(workspace && (workspace.country !== order.country || workspace.description !== order.description || researchCriteriaSchema.safeParse(workspace.criteria).success && JSON.stringify(workspace.criteria) !== JSON.stringify((order.audienceRequest as { criteria?: unknown }).criteria))),
    companies, rejections: order.rejections, error: order.failureMessage, code: order.failureCode, requestId: order.providerRequestId };
}
const emptyDelivery: Prisma.ProspectingOrderWhereInput = {
  OR: [{ status: "failed" }, { status: "completed", result: { equals: [] } }],
};
export async function prospectSnapshot(userId: string, cursor?: string, submissionId?: string) {
  await expireTokens(userId);
  const tokens = await tokenSnapshot(userId);
  if (cursor && !await prisma.prospectingOrder.findFirst({ where: { id: cursor, userId }, select: { id: true } })) throw new ProspectingError("找不到名單頁次 / Invalid history cursor", 400, "invalid_cursor");
  const [workspace, rights, context, orders, pending, usage, failure] = await Promise.all([
    prisma.prospectingWorkspace.findUnique({ where: { userId } }), eligibility(userId), exclusions(userId),
    prisma.prospectingOrder.findMany({ where: { userId, NOT: emptyDelivery }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 21, ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}) }),
    prisma.prospectingOrder.findFirst({ where: { userId, status: { in: activeOrderStatuses } } }),
    prisma.prospectingOrder.aggregate({ where: { userId, period: utcPeriod() }, _sum: { reservedCount: true, deliveredCount: true } }),
    submissionId && !cursor ? prisma.prospectingOrder.findUnique({ where: { userId_requestId: { userId, requestId: submissionId }, AND: emptyDelivery } }) : null,
  ]);
  const suggested = audienceDescription(readIcp(context.profile?.icpDetails)) || context.profile?.icp?.slice(0, 4000) || "";
  const values = workspace || { revision: 0, country: researchEnabled(userId) ? worldwideMarket : "TW", description: suggested };
  const delivered = usage._sum.deliveredCount || 0, reserved = usage._sum.reservedCount || 0;
  const gift = rights.poc ? await prisma.tokenLedger.findUnique({ where: { eventKey: `poc:${userId}` } }) : null;
  const pricing = { ...tokens.pricing, searchFee: gift?.availableDelta || tokens.pricing.searchFee };
  const ai = researchEnabled(userId), legacy = !legacySubmissionsDisabled();
  const icp = readIcp(context.profile?.icpDetails);
  return { pricing, tokens: { available: tokens.available, reserved: tokens.reserved, ...(tokens.mode ? { mode: tokens.mode } : {}) }, enabled: ai || legacy && (configured() || backupEnabled()), provider: ai || !legacy ? researchProvider : backupEnabled() ? "anthropic_backup" : "omrade", backupUntil: backupEnabled() ? backupUntil() : null, access: rights, workspace: { revision: values.revision, country: values.country, description: values.description, suggested, criteria: researchCriteriaSchema.safeParse(workspace?.criteria).data || null, suggestedOffering: context.profile?.oneLinePitch || "", suggestedIndustry: icp?.who || "", suggestedRegion: icp?.location || "" },
    quota: { period: utcPeriod(), limit: pricing.monthlyCompanies, delivered, reserved, remaining: Math.max(0, pricing.monthlyCompanies - delivered - reserved) },
    pending: pending ? orderView(pending, context.names, workspace || values) : null,
    failure: failure ? { ...orderView(failure, context.names, values), tokenFee: await feeView(failure.id) } : null,
    orders: await Promise.all(orders.slice(0, 20).map(async o => ({ ...orderView(o, context.names, workspace || values), tokenFee: await feeView(o.id) }))), nextCursor: orders.length > 20 ? orders[19].id : null };
}
export async function getProspectOrder(userId: string, id: string) {
  const [order, context, workspace] = await Promise.all([prisma.prospectingOrder.findFirst({ where: { id, userId } }), exclusions(userId), prisma.prospectingWorkspace.findUnique({ where: { userId } })]);
  if (!order) throw new ProspectingError("找不到公司搜尋訂單 / Search order not found", 404, "not_found");
  return { ...orderView(order, context.names, workspace), tokenFee: await feeView(order.id) };
}
async function feeView(id: string) {
  const fee = await resourceFee(prisma as unknown as DB, "search", id);
  return fee ? { amount: fee.amount, status: fee.status } : null;
}
export async function createProspectOrder(userId: string, input: z.infer<typeof orderInputSchema>) {
  const payloadHash = hash(input);
  const saved = await prisma.$transaction(async raw => {
    const tx = raw as unknown as Prisma.TransactionClient;
    await lockMember(tx, userId);
    const replay = await tx.prospectingOrder.findUnique({ where: { userId_requestId: { userId, requestId: input.requestId } } });
    if (replay) { if (replay.payloadHash !== payloadHash) throw new ProspectingError("同一次提交已使用不同內容；請比較最新版 / Request ID already used with different content", 409, "idempotency_conflict"); return { id: replay.id, status: replay.status }; }
    if (input.criteria && regionContainsChannel(input.criteria.region)) throw new ProspectingError(regionChannelError, 400, "invalid_geographic_region");
    if (input.planId && !await tx.actionPlan.findFirst({ where: { id: input.planId, userId, activeKey: userId, archivedAt: null }, select: { id: true } })) throw new ProspectingError("找不到本人有效計畫 / Active plan not found", 404, "plan_not_found");
    const pricing = await memberTokenQuote(tx, userId);
    if (input.pricingVersion !== pricing.version || input.count !== 5) throw new ProspectingError(`新搜尋固定五家公司，請重新載入確認報價 / New searches require five companies; reload and confirm current pricing`, input.pricingVersion && input.pricingVersion !== pricing.version ? 409 : 400, "pricing_confirmation_required");
    const research = researchEnabled(userId);
    if (input.country === worldwideMarket && !research) throw new ProspectingError("全球搜尋需要 AI 公司研究 / Worldwide search requires AI company research", 400, "worldwide_requires_research");
    const legacy = !legacySubmissionsDisabled();
    const backup = legacy && backupEnabled();
    const provider = research || !legacy ? researchProvider : backup ? backupProvider : "omrade";
    if ((input.provider || "omrade") !== provider) throw new ProspectingError("搜尋服務已切換，請重載並重新同意傳送條件 / Search provider changed; reload and confirm consent", 409, "provider_confirmation_required");
    if (!research && (!legacy || !configured() && !backup)) throw new ProspectingError("公司搜尋尚未開放，已存名單仍可查看 / Company search is not configured; saved lists remain readable", 503, "not_configured");
    const criteria = research ? researchCriteriaSchema.parse(input.criteria) : null;
    const rights = await eligibility(userId, tx);
    if (!rights.canSearch) throw new ProspectingError(rights.activeTrial && !rights.claimed ? "完成三家有效訪談後可領一次五家公司 / Complete three valid company interviews for one five-company POC" : "需要 NOVA 或有效既有權益；一般試用 POC 每帳號一次 / NOVA or valid existing entitlement required; trial POC is once per account", 403, "access_required");
    if (rights.poc && input.count !== 5) throw new ProspectingError("POC 每次限五家公司 / Trial POC is limited to five companies", 400, "poc_count");
    const pending = await tx.prospectingOrder.findFirst({ where: { userId, OR: [{ status: { in: activeOrderStatuses } }, { leaseUntil: { gt: new Date() } }] }, select: { id: true } });
    if (pending) throw new ProspectingError("已有搜尋進行中，請查看原訂單 / A search is already in progress; check the original order", 409, "order_pending");
    const workspace = await tx.prospectingWorkspace.findUnique({ where: { userId } });
    if ((workspace?.revision || 0) !== input.revision) throw new ProspectingError("另一頁已更新搜尋條件，輸入保留；請載入並比對 / Search criteria changed in another tab; reload and compare", 409, "version_conflict");
    const period = utcPeriod(), monthly = await tx.prospectingOrder.aggregate({ where: { userId, period }, _sum: { reservedCount: true, deliveredCount: true } });
    if ((monthly._sum.reservedCount || 0) + (monthly._sum.deliveredCount || 0) + input.count > pricing.monthlyCompanies) throw new ProspectingError("本月交付與預留量已達上限，請選較小批次或下個 UTC 月再試 / Monthly delivered and reserved limit reached; choose a smaller batch or retry next UTC month", 429, "member_quota");
    const context = await exclusions(userId, tx, true), definition = { description: input.description, countries: input.country === worldwideMarket ? [] : [input.country], industries: [], exclude_domains: context.domains, contact_requirement: "email_or_contact_page" };
    const audienceHash = hash(definition), sameAudience = workspace?.audienceHash === audienceHash && workspace.omradeIcpId && workspace.omradeIcpVersion;
    await tx.prospectingWorkspace.upsert({ where: { userId }, create: { userId, country: input.country, description: input.description, ...(criteria ? { criteria: json(criteria) } : {}), revision: 1 }, update: { country: input.country, description: input.description, ...(criteria ? { criteria: json(criteria) } : {}), revision: { increment: 1 } } });
    if (backup) {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(537291736)::text`;
      const previous = await backupOrders(tx), usage = backupUsage(previous);
      if (previous.some(o => o.userId === userId)) throw new ProspectingError("臨時 AI 搜尋每帳號一次，已存名單可查看及重新核對來源 / Temporary AI search is once per account; saved lists can be read and rechecked", 429, "backup_member_limit");
      if (usage.attempts >= backupLimit || usage.committedMicros > backupBudgetMicros - backupHoldMicros && !previous.some(o => o.status === "running")) throw new ProspectingError("臨時 AI 搜尋名額或安全預算已用完，未扣點 / Temporary AI search capacity or safety budget exhausted; no Token charged", 429, "backup_budget_limit");
    }
    const order = await tx.prospectingOrder.create({ data: { userId, requestId: input.requestId, payloadHash, country: input.country, description: input.description, count: input.count, poc: rights.poc, period, reservedCount: input.count,
      audienceRequest: json({ name: "NOVA confirmed buyer criteria", definition, ...(criteria ? { criteria } : {}) }), audienceKey: randomUUID(), audienceParentId: workspace?.omradeIcpId || null,
      omradeIcpId: sameAudience ? workspace!.omradeIcpId : null, omradeIcpVersion: sameAudience ? workspace!.omradeIcpVersion : null, orderKey: randomUUID(), ...(research ? { providerRequest: json({ provider: researchProvider, version: 1, model: researchModel, extractionModel: researchExtractionModel }) } : backup ? { providerRequest: json({ provider: backupProvider, campaign: backupUntil(), model: backupModel, costMicros: 0 }) } : {}) } });
    if (research) await reserveResearch(tx, order.id, period);
    if (rights.poc && !await tx.tokenLedger.findUnique({ where: { eventKey: `poc:${userId}` } })) await grantTokens(tx, userId, pricing.searchFee, `poc:${userId}`, "一次公司搜尋 POC 贈額 / One-time search POC grant");
    await reserveTokens(tx, { userId, requestId: input.requestId, payloadHash, kind: "search", poc: rights.poc, resourceId: order.id, expiresAt: new Date(Date.now() + 86400000), metadata: { exclusions: context.names, ...(input.planId ? { planId: input.planId } : {}) } });
    return { id: order.id, status: order.status };
  }, { timeout: 15000 });
  invalidateProspectingSchedule();
  return saved;
}
export async function addProspectContact(userId: string, orderId: string, companyId: string) {
  return prisma.$transaction(async raw => {
    const tx = raw as unknown as DB; await lockMember(tx, userId);
    if (!(await eligibility(userId, tx)).fullAccess) throw new ProspectingError("升級後可使用跟進工作區 / Upgrade to use the follow-up workspace", 403, "access_required");
    const order = await tx.prospectingOrder.findFirst({ where: { id: orderId, userId, status: "completed" } });
    const company = order && storedCompanies(order).find(c => c.id === companyId);
    if (!company || !order.checkedAt || Date.now() - order.checkedAt.getTime() > 86400000) throw new ProspectingError("請先重新核對這份本人名單 / Recheck this list before adding a contact", 409, "recheck_required");
    const id = `omrade_${hash([userId, company.id])}`;
    const existing = await tx.contact.findUnique({ where: { id } });
    if (existing) return { id: existing.id };
    const same = await tx.contact.findFirst({ where: { userId, company: { equals: company.name, mode: "insensitive" } } });
    if (same) return { id: same.id };
    const contact = await tx.contact.create({ data: { id, userId, name: company.contact.name || `${company.name} · Company contact`, company: company.name, email: company.contact.kind === "email" ? company.contact.value : null,
      status: "lead", notes: `${company.research ? "NOVA AI" : "Omrade"} public source: ${company.contact.source}\nCompany: ${company.website}\n${company.contact.role || "Company contact; no named person confirmed"}${company.research?.classification === "needs_confirmation" ? "\nTarget criteria require confirmation; not a fully qualified lead." : ""}` } });
    return { id: contact.id };
  });
}

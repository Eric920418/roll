import { researchBudget } from "@/lib/prospecting/research-budget";
import { researchSelected } from "@/lib/prospecting/research-config";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth/guard";
import { unauthorized } from "@/lib/api";
import { privateOk } from "@/lib/member-http";
import { prisma } from "@/lib/prisma";
import { backupOrders, backupUsage, backupEnabled, backupUntil, backupBudgetMicros } from "@/lib/prospecting/backup";
import type { Prisma } from "@prisma/client";
import { configured } from "@/lib/prospecting/client";
import { utcPeriod, publicProspectSchema } from "@/lib/prospecting/schema";
import { researchQualified } from "@/lib/prospecting/research-contract";
import { providerUsage } from "@/lib/prospecting/worker";
import { prospectingFailure } from "@/lib/prospecting/http";
export async function GET(req: Request) {
  try {
    if (!await getAdminSession()) return unauthorized();
    const params = new URL(req.url).searchParams;
    const cursor = z.string().uuid().optional().parse(params.get("cursor") || undefined);
    const [usage, orders] = await Promise.all([
      prisma.prospectingOrder.aggregate({ where: { period: utcPeriod() }, _sum: { deliveredCount: true, reservedCount: true }, _count: true }),
      prisma.prospectingOrder.findMany({ orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 51, ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}), select: { id: true, userId: true, updatedAt: true, providerOrderId: true, providerRequest: true, status: true, count: true, deliveredCount: true, result: true, rejections: true, failureCode: true, failureMessage: true, providerRequestId: true, createdAt: true, acceptedAt: true, deliveredAt: true, attempts: true } }),
    ]);
    const backup = { enabled: backupEnabled(), until: backupUntil(), ...backupUsage(await backupOrders(prisma as unknown as Prisma.TransactionClient)), budgetMicros: backupBudgetMicros };
    return privateOk({ research: researchSelected() ? await researchBudget() : null, backup, enabled: !researchSelected() && configured(), period: utcPeriod(), delivered: usage._sum.deliveredCount || 0, reserved: usage._sum.reservedCount || 0, orders: orders.slice(0, 50).map(o => ({ ...o, provider: (o.providerRequest as { provider?: string } | null)?.provider || "omrade", providerRequest: undefined, result: undefined, usable: Array.isArray(o.result) ? o.result.length : 0, qualified: (publicProspectSchema.array().safeParse(o.result).data || []).filter(researchQualified).length, pending: (publicProspectSchema.array().safeParse(o.result).data || []).filter(c => c.research?.classification === "needs_confirmation").length, seconds: o.deliveredAt && o.acceptedAt ? Math.round((+o.deliveredAt - +o.acceptedAt) / 1000) : null })), nextCursor: orders.length > 50 ? orders[49].id : null, provider: params.get("usage") === "1" && !researchSelected() && configured() ? await providerUsage() : null });
  } catch (error) { return prospectingFailure(error); }
}

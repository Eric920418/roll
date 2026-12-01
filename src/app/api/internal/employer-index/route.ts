import { timingSafeEqual, createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { browserMutationGuard } from "@/lib/security/http";
import { currentEmployerIndex, indexKey, taiwanJobsKey, taiwanJobsProfile } from "@/lib/prospecting/employer-index";

export async function PUT(request: Request) {
  const blocked = browserMutationGuard(request);
  if (blocked) return blocked;
  const secret = process.env.PROSPECT_EMPLOYER_INDEX_TOKEN;
  const hash = (value: string) => createHash("sha256").update(value).digest();
  if (!secret || !timingSafeEqual(hash(request.headers.get("authorization") || ""), hash("Bearer " + secret))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.text();
  if (body.length > 200000) return Response.json({ error: "Index too large" }, { status: 413 });
  let raw: unknown;
  try { raw = JSON.parse(body); } catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }
  const value = currentEmployerIndex(raw);
  if (!value) return Response.json({ error: "Invalid or expired source observations" }, { status: 422 });
  const key = taiwanJobsProfile(value.entries[0].url) ? taiwanJobsKey : indexKey;
  const updated = await prisma.$executeRaw`
    INSERT INTO "Setting" ("key", "value", "updatedAt") VALUES (${key}, ${JSON.stringify(value)}::jsonb, NOW())
    ON CONFLICT ("key") DO UPDATE SET "value" = EXCLUDED."value", "updatedAt" = NOW()
    WHERE ("Setting"."value"->>'checkedAt')::timestamptz < (EXCLUDED."value"->>'checkedAt')::timestamptz
  `;
  if (!updated) return Response.json({ error: "Snapshot already superseded" }, { status: 409 });
  return Response.json({ count: value.entries.length, checkedAt: value.checkedAt });
}

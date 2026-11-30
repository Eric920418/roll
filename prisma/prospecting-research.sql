ALTER TABLE "ProspectingWorkspace" ADD COLUMN IF NOT EXISTS "criteria" JSONB;
CREATE TABLE IF NOT EXISTS "ProspectingResearchSpend" (
  "orderId" TEXT PRIMARY KEY,
  "period" TEXT NOT NULL CHECK ("period" ~ '^\d{4}-\d{2}$'),
  "state" TEXT NOT NULL DEFAULT 'reserved' CHECK ("state" IN ('reserved','running','settled','unknown','cancelled')),
  "heldMicros" INTEGER NOT NULL DEFAULT 3000000 CHECK ("heldMicros" >= 0 AND "heldMicros" <= 3000000),
  "costMicros" INTEGER NOT NULL DEFAULT 0 CHECK ("costMicros" >= 0),
  "checkpoint" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "ProspectingResearchSpend_period_idx" ON "ProspectingResearchSpend"("period");

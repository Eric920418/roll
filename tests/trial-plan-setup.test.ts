import { personalizationSchema, type Personalization } from "../src/lib/action-plan/personalization";
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { DIAGNOSTIC_QUESTIONS } from "../src/lib/action-plan/builder-draft";
import { readDiscoverySetup } from "../src/lib/discovery/policy";
import { planContent } from "../src/lib/billing/catalog";

function loader(mocks: Record<string, unknown>) {
  const native = createRequire(import.meta.url), cache = new Map<string, { exports: unknown }>();
  function load<T>(file: string): T {
    const path = resolve(file); if (cache.has(path)) return cache.get(path)!.exports as T;
    const mod = { exports: {} }; cache.set(path, mod);
    runInNewContext(ts.transpileModule(readFileSync(path, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText, {
      module: mod, exports: mod.exports, process, console, Date, Error, SyntaxError, URL, Request, Response, Headers, Buffer, setTimeout, clearTimeout,
      require: (id: string) => id in mocks ? mocks[id] : id === "server-only" ? {} : id.startsWith("@/") ? load(`src/${id.slice(2)}.ts`) : id.startsWith(".") ? load(resolve(dirname(path), `${id}.ts`)) : native(id),
    });
    return mod.exports as T;
  }
  return load;
}
const diagnosis = { companyStage: "MVP", stageReason: "A working prototype is ready", stageConfidence: 70, bottleneckGroup: "Sales", bottleneckCode: "no_icp", bottleneckReason: "Your answers describe unclear target buyers", bottleneckConfidence: 60 };
const input = () => ({ requestId: randomUUID(), locale: "en" as const, answers: DIAGNOSTIC_QUESTIONS.en.map(question => ({ question, answer: "We have an MVP and want to validate our first paying customers." })) });

test("Free signup advertises the SPARK starter trial and bilingual signup copy", () => {
  assert(planContent(false).free.features.some(v => v.includes("14-day SPARK trial")));
  for (const locale of ["en", "zh-tw"]) {
    const copy = JSON.parse(readFileSync(`messages/${locale}.json`, "utf8"));
    assert.match(copy.Auth.company.website, /optional|選填/);
    assert.match(copy.Auth.signup.rollonCode, /optional|選填/);
    assert.match(copy.Quiz.growthResult.finish, /journey|創業旅程/);
  }
});

test("New trial workspace presents questions before interview tasks; paid users get an expanded builder", async () => {
  const native = createRequire(import.meta.url), account = { id: "qa", trialPolicy: "interviews-3-v1" };
  let stateCalls = 0;
  const snapshot = { journeyId: null, version: 0, setup: null, active: true, paid: false, total: 0, target: 3, preview: null };
  const mocks: Record<string, unknown> = {
    react: { ...native("react"), useState: (value: unknown) => [stateCalls++ === 0 ? snapshot : value, () => {}], useEffect() {}, useCallback: (fn: unknown) => fn, useRef: (value: unknown) => ({ current: value }) },
    "next-intl": { useLocale: () => "en" }, "next/link": "Link", "@/lib/discovery/policy": { discoveryReportSchema: { safeParse: () => ({}) } },
    "../PersonalizationQuestions": { PersonalizationSummary: "PersonalizationSummary" }, "../ActionPlanBuilder": "ActionPlanBuilder", "../NextStepsTour": "NextStepsTour", "../CustomerDiscovery": "CustomerDiscovery", "../prospecting/ProspectSearch": "ProspectSearch", "../ValidationWorkspace": "ValidationWorkspace", "../LearningResources": "LearningResources", "./FounderOffer": "FounderOffer",
  };
  const walk = (node: unknown, parents: unknown[] = []): { type: unknown; props: Record<string, unknown>; parents: unknown[] }[] => {
    if (!node || typeof node !== "object") return [];
    const n = node as { type: unknown; props?: Record<string, unknown> };
    return [{ type: n.type, props: n.props || {}, parents }, ...[n.props?.children].flat(Infinity).flatMap(child => walk(child, [...parents, n.type]))];
  };
  const trial = loader(mocks)<{ default(p: unknown): unknown }>("src/components/dashboard/discovery/DiscoveryJourney.tsx");
  const tree = walk(trial.default({ userId: account.id, compactTrial: true }));
  assert(tree.some(n => n.type === "ActionPlanBuilder" && n.props.autoOpen === true && n.props.discoveryTrial === true));
  assert(!tree.some(n => n.type === "CustomerDiscovery"));
  const components = ["InvestorProgress", "NextStepsTour", "ConversationHistory", "GettingStartedHint", "AgendaBoard", "PlanPaywall", "DiscoveryJourney"];
  const pageMocks = Object.fromEntries(components.map(name => [name === "InvestorProgress" ? "@/components/dashboard/network/NetworkPanels" : name === "DiscoveryJourney" ? "@/components/dashboard/discovery/DiscoveryJourney" : `@/components/dashboard/${name}`, name === "InvestorProgress" ? { InvestorProgress: name } : name]));
  const page = loader({ ...pageMocks, "@/components/dashboard/roundtables/Commitments": "RoundtableCommitments", "@/components/dashboard/prospecting/ProspectSearch": "ProspectSearch", "@/lib/auth/guard": { requireUserPage: async () => account }, "next-intl/server": { setRequestLocale() {}, getTranslations: async () => (key: string) => key }, "@/lib/billing/gate": { requirePlan: async () => account }, "@/lib/auth/account": { getCurrentAccount: async () => account }, "@/lib/discovery/policy": { isDiscoveryMember: () => true }, "@/lib/discovery/service": { getDiscoverySnapshot: async () => snapshot }, "@/lib/action-plan/service": { getActiveActionPlan: async () => null } })<{ default(p: unknown): Promise<unknown> }>("src/app/[locale]/dashboard/(shell)/agenda/page.tsx");
  const paid = walk(await page.default({ params: Promise.resolve({ locale: "en" }), searchParams: Promise.resolve({}) }));
  assert(paid.some(n => n.type === "AgendaBoard" && n.props.guided === true && !n.parents.includes("details")));
  assert(!paid.some(n => n.type === "DiscoveryJourney" || n.type === "NextStepsTour"));
});

test("Trial setup is private, bounded, cached, explicitly confirmed and cannot grant paid tasks", { skip: !process.env.ROLL_REWARDS_TEST_DATABASE_URL }, async t => {
  const url = new URL(process.env.ROLL_REWARDS_TEST_DATABASE_URL!); assert(["127.0.0.1", "localhost"].includes(url.hostname) && url.pathname.startsWith("/roll_rewards_qa"));
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url.href, max: 8 }) });
  const ids: string[] = []; let uid: string | null = null, calls = 0, fail = false, allowed = true, paid = false, pending: Promise<void> | null = null;
  class WriteError extends Error { constructor(message: string, public status = 409) { super(message); } }
  const member = async () => { const row = await db.user.create({ data: { email: `setup-${randomUUID()}@example.invalid`, trialPolicy: "interviews-3-v1", trialPlan: "pro", trialStartsAt: new Date(Date.now() - 1000), trialEndsAt: new Date(Date.now() + 14 * 86400000) } }); ids.push(row.id); return row; };
  const account = async () => uid ? { ...await db.user.findUniqueOrThrow({ where: { id: uid } }), profile: null } : null;
  const load = loader({ "@/lib/prisma": { prisma: db }, "@/lib/auth/account": { getCurrentAccount: account }, "@/lib/auth/guard": { getUserSession: async () => uid ? { uid } : null }, "@/lib/billing/gate": { requirePlan: async () => null, getEffectivePlan: () => paid ? "pro" : "free" }, "@/lib/action-plan/service": { PlanWriteError: WriteError }, "@/lib/customer-insights/service": {}, "@/lib/validation/service": {}, "@/lib/quiz/result": { getLatestQuizResult: async () => null }, "@/lib/security/http": { browserMutationGuard: () => null }, "@/lib/rate-limit": { DAY_MS: 86400000, checkRateLimit: async (...args: Parameters<typeof import("../src/lib/rate-limit").checkRateLimit>) => allowed ? limiter.checkRateLimit(...args) : { ok: false } }, "@/lib/action-plan/ai": { diagnoseActionPlan: async (request: { answers: unknown[]; messages: unknown[]; personalization?: Personalization }) => { calls++; if (request.personalization) assert(personalizationSchema.safeParse(request.personalization).success); else assert.equal(request.answers.length, 3); assert.equal(request.messages.length, 0); if (pending) await pending; if (fail) throw Error("Injected analysis failure"); return { status: "ready", diagnosis }; } }, "@/lib/ai/allowance": { reserveAiUsage: () => { throw Error("Must not grant or consume monthly AI credit"); } }, "@anthropic-ai/sdk": class { constructor() { throw Error("Unexpected direct paid AI call"); } }, "@/lib/api": { ok: (data: unknown, status = 200) => Response.json({ data }, { status }), fail: (error: string, status = 400) => Response.json({ error }, { status }), unauthorized: () => Response.json({}, { status: 401 }), failFromError: () => Response.json({ error: "Safe error" }, { status: 500 }) } });
  const limiter: typeof import("../src/lib/rate-limit") = load("src/lib/rate-limit.ts");
  const setup = load<typeof import("../src/lib/discovery/setup")>("src/lib/discovery/setup.ts"), service = load<typeof import("../src/lib/discovery/service")>("src/lib/discovery/service.ts");
  const diagnose = load<typeof import("../src/app/api/action-plans/diagnose/route")>("src/app/api/action-plans/diagnose/route.ts"), generate = load<typeof import("../src/app/api/action-plans/generate/route")>("src/app/api/action-plans/generate/route.ts"), discovery = load<typeof import("../src/app/api/discovery/route")>("src/app/api/discovery/route.ts");
  const req = (body: unknown) => ({ json: async () => body }) as never;
  try {
    const owner = await member(), body = input();
    await t.test("No session or expired trial is rejected; empty start cannot bypass the questions", async () => {
      assert.equal((await diagnose.POST(req(body))).status, 401); uid = owner.id;
      assert.equal((await discovery.POST(req({}))).status, 409); assert.equal(await db.discoveryJourney.count({ where: { userId: uid } }), 0);
      assert.equal((await diagnose.POST(req({ ...body, answers: [{ question: "q", answer: " " }] }))).status, 400);
      const first = await diagnose.POST(req({ ...body, answers: body.answers.slice(0, 1) })); assert.equal(first.status, 200); assert.equal((await first.json()).data.question, DIAGNOSTIC_QUESTIONS.en[1]); assert.equal(calls, 0);
    });
    await t.test("Three answers produce one cached diagnosis; altered diagnosis and unconfirmed interviews fail", async () => {
      const empty = await db.discoveryJourney.create({ data: { userId: owner.id } });
      assert.equal((await service.getDiscoverySnapshot(owner.id)).needsSetup, true);
      await assert.rejects(db.$transaction(tx => service.lockDiscoveryWrite(tx, owner.id, empty.id, true)), /confirm|確認/);
      assert.equal((await diagnose.POST(req(body))).status, 200); assert.equal(calls, 1);
      assert.equal((await diagnose.POST(req(body))).status, 200); assert.equal(calls, 1);
      const snapshot = await service.getDiscoverySnapshot(owner.id); assert.equal(snapshot.canCreate, false); assert.equal(snapshot.target, 3);
      await assert.rejects(db.$transaction(tx => service.lockDiscoveryWrite(tx, owner.id, snapshot.journeyId!, true)), /confirm|確認/);
      const request = { ...body, diagnosis, candidateCount: 5 };
      assert.equal((await generate.POST(req({ ...request, diagnosis: { ...diagnosis, stageReason: "Forged different reason" } }))).status, 409);
      const result = await generate.POST(req(request)); assert.equal(result.status, 201); assert.equal((await result.json()).data.canCreate, true);
      await db.$transaction(tx => service.lockDiscoveryWrite(tx, owner.id, snapshot.journeyId!, true));
      const version = (await service.getDiscoverySnapshot(owner.id)).version;
      assert.equal((await generate.POST(req(request))).status, 201); assert.equal((await service.getDiscoverySnapshot(owner.id)).version, version);
      assert.equal(await setup.discoverySetupResult(owner.id, body.requestId), snapshot.journeyId);
      const stranger = await member(); assert.equal(await setup.discoverySetupResult(stranger.id, body.requestId), null);
      assert.equal(await db.actionPlan.count({ where: { userId: owner.id } }), 0); assert.equal(await db.aiAllowance.count({ where: { userId: owner.id } }), 0);
    });
    await t.test("Correcting the provider workspace keeps old failed counters and enforces the new daily cap", async () => {
      const other = await member(); uid = other.id;
      const oldKey = `discovery:setup:${other.id}`;
      await db.rateCounter.create({ data: { key: oldKey, count: 3, windowStart: new Date() } });
      const previous = process.env.ANTHROPIC_WORKSPACE_ID; process.env.ANTHROPIC_WORKSPACE_ID = "wrkspc_fundedQA";
      try {
        for (let i = 0; i < 3; i++) await setup.prepareDiscoverySetup(await account() as never, input());
        await assert.rejects(setup.prepareDiscoverySetup(await account() as never, input()), /limit|上限/);
        process.env.ANTHROPIC_WORKSPACE_ID = " \nwrkspc_fundedQA\n ";
        await assert.rejects(setup.prepareDiscoverySetup(await account() as never, input()), /limit|上限/);
        assert.equal((await db.rateCounter.findUniqueOrThrow({ where: { key: oldKey } })).count, 3);
        const counters = await db.rateCounter.findMany({ where: { key: { contains: other.id } } });
        assert.equal(counters.length, 2); assert(counters.every(row => row.count === 3));
      } finally { if (previous === undefined) delete process.env.ANTHROPIC_WORKSPACE_ID; else process.env.ANTHROPIC_WORKSPACE_ID = previous; }
    });
    await t.test("Paid legacy entry needs a confirmed three-answer plan before creating a workspace", async () => {
      const other = await member(); uid = other.id; paid = true;
      assert.equal((await discovery.POST(req({}))).status, 409);
      assert.equal((await service.getDiscoverySnapshot(uid)).canStart, false);
      await db.actionPlan.create({ data: { userId: uid, activeKey: uid, requestId: randomUUID(), locale: "en", ...diagnosis, diagnosticAnswers: input().answers } });
      assert.equal((await service.getDiscoverySnapshot(uid)).canStart, true);
      assert.equal((await discovery.POST(req({}))).status, 200);
      assert.equal((await service.getDiscoverySnapshot(uid)).canCreate, true);
      paid = false;
    });
    await t.test("Existing legacy interviews remain available without fabricated setup answers", async () => {
      const other = await member(); uid = other.id;
      const old = await db.discoveryJourney.create({ data: { userId: uid } });
      await db.meetingNote.create({ data: { userId: uid, title: "Existing interview", insight: { company: "Legacy buyer", notes: "A saved actual interview", journeyId: old.id } } });
      const snapshot = await service.getDiscoverySnapshot(uid);
      assert.equal(snapshot.setup, null); assert.equal(snapshot.needsSetup, false); assert.equal(snapshot.canCreate, true);
      await db.$transaction(tx => service.lockDiscoveryWrite(tx, other.id, old.id, true));
    });
    await t.test("Parallel analysis holds one lease, failures keep answers, and expiry cannot be confirmed", async () => {
      const other = await member(); uid = other.id; const next = input(); fail = true;
      await assert.rejects(setup.prepareDiscoverySetup(await account() as never, next), /Injected/); fail = false;
      const failed = await db.discoveryJourney.findUniqueOrThrow({ where: { userId: uid } }); assert.equal(failed.analysisToken, null); assert.equal(readDiscoverySetup(failed.setup)?.answers.length, 3);
      let release!: () => void; pending = new Promise<void>(resolve => { release = resolve; });
      const running = setup.prepareDiscoverySetup(await account() as never, next);
      for (let i = 0; i < 50; i++) { if ((await db.discoveryJourney.findUniqueOrThrow({ where: { userId: uid } })).analysisToken) break; await new Promise(resolve => setTimeout(resolve, 10)); }
      await assert.rejects(setup.prepareDiscoverySetup(await account() as never, next), /processing|處理/); release(); await running; pending = null;
      await db.user.update({ where: { id: uid }, data: { trialEndsAt: new Date(Date.now() - 1000) } });
      assert.equal((await generate.POST(req({ ...next, diagnosis }))).status, 403);
      assert.equal(readDiscoverySetup((await db.discoveryJourney.findUniqueOrThrow({ where: { userId: uid } })).setup)?.confirmed, false);
      const limited = await member(); uid = limited.id; allowed = false;
      await assert.rejects(setup.prepareDiscoverySetup(await account() as never, input()), /limit|上限/); allowed = true;
      assert.equal(await db.discoveryJourney.count({ where: { userId: uid } }), 0);
    });
    await t.test("Five choices reuse saved opening answers, cache by all choices, retain progress and never grant paid plans", async () => {
      const other = await member(); uid = other.id;
      const opening = input().answers;
      await db.actionPlan.create({ data: { userId: uid, locale: "en", requestId: randomUUID(), ...diagnosis, diagnosticAnswers: opening } });
      const context = await diagnose.GET();
      assert.equal(context.status, 200); assert.deepEqual((await context.json()).data.openingAnswers, opening);
      const personalization = { payingCustomers: "6-20", interviews: "6-15", channel: "outreach", weeklyTime: "under3", goal: "fundraising" } as const;
      const next = { requestId: randomUUID(), locale: "en" as const, answers: opening, personalization };
      const baseline = calls;
      assert.equal((await diagnose.POST(req(next))).status, 200);
      assert.equal((await diagnose.POST(req(next))).status, 200); assert.equal(calls, baseline + 1);
      const changed = { ...next, personalization: { ...personalization, channel: "events" as const } };
      assert.equal((await diagnose.POST(req(changed))).status, 200); assert.equal(calls, baseline + 2);
      assert.equal((await generate.POST(req({ ...next, diagnosis }))).status, 409);
      const saved = await generate.POST(req({ ...changed, diagnosis })); assert.equal(saved.status, 201);
      const snapshot = (await saved.json()).data;
      assert.equal(snapshot.total, 0); assert.equal(snapshot.target, 3); assert.equal(snapshot.setup.personalization.channel, "events");
      assert.deepEqual(snapshot.setup.answers, opening);
      const version = snapshot.version;
      await generate.POST(req({ ...changed, diagnosis })); assert.equal((await service.getDiscoverySnapshot(uid)).version, version);
      assert.equal(await db.actionPlan.count({ where: { userId: uid } }), 1);
      assert.equal(await db.aiAllowance.count({ where: { userId: uid } }), 0);
      const foreign = await member(); uid = foreign.id;
      assert.deepEqual((await (await diagnose.GET()).json()).data.openingAnswers, []);
      uid = other.id;
      await assert.rejects(setup.prepareDiscoverySetup(await account() as never, { ...changed, requestId: randomUUID() }), /confirmed|確認/);
      assert.deepEqual((await service.getDiscoverySnapshot(uid)).setup?.answers, opening);
    });
  } finally { await db.rateCounter.deleteMany({ where: { OR: ids.map(id => ({ key: { contains: id } })) } }); await db.user.deleteMany({ where: { id: { in: ids } } }); await db.$disconnect(); }
});

// A signup trial must reach the same first-roadmap path as an eligible member,
// without an administrator upgrading it to Business or manually issuing credits.
test("SPARK signup trial grants bounded roadmap access without beta escalation or renewal on login", async () => {
  const { pdfRuntime } = await import('./helpers/pdf-runtime');
  const saved = process.env.STARTER_SPARK_TRIAL_ENABLED;
  try {
    process.env.STARTER_SPARK_TRIAL_ENABLED = 'true';
    const load = pdfRuntime({ 'server-only': {}, '@/lib/auth/account': {} }, { process });
    const policy = load<typeof import('../src/lib/discovery/policy')>('src/lib/discovery/policy.ts');
    const gate = load<typeof import('../src/lib/billing/gate')>('src/lib/billing/gate.ts');
    const now = new Date('2026-12-05T04:00:00Z'), grant = policy.newDiscoveryTrial(now);
    assert.equal(grant.trialPolicy, 'spark-14d-v1');
    const account = { ...grant, plan: 'free' as const, trialPlan: grant.trialPlan as 'pro', betaAccess: true, subscriptionStatus: null, paypalSubscriptionId: null, currentPeriodEnd: null, planUpdatedAt: null };
    assert.equal(gate.getEffectivePlan(account, now), 'pro');
    assert.equal(gate.getPaidPlan(account, now), 'free');
    assert.equal(gate.getEffectivePlan(account, new Date(+now - 1)), 'free');
    assert.equal(gate.getEffectivePlan(account, new Date(+now + 14 * 86400000)), 'free');
    assert.equal(grant.trialEndsAt!.getTime() - now.getTime(), 14 * 86400000);
    assert.equal(policy.isDiscoveryMember(account), false);
  } finally { if (saved === undefined) delete process.env.STARTER_SPARK_TRIAL_ENABLED; else process.env.STARTER_SPARK_TRIAL_ENABLED = saved; }
});

test("Email and Google signup can create the first roadmap on SPARK without admin or credit top-ups", { skip: !process.env.ROLL_REWARDS_TEST_DATABASE_URL }, async () => {
  const { pdfRuntime } = await import('./helpers/pdf-runtime');
  const url = new URL(process.env.ROLL_REWARDS_TEST_DATABASE_URL!);
  assert(['localhost', '127.0.0.1'].includes(url.hostname) && url.pathname.startsWith('/roll_rewards_qa'));
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url.href, max: 4 }) });
  const ids: string[] = []; let uid: string | null = null;
  const environment = { ...process.env, STARTER_SPARK_TRIAL_ENABLED: 'true', MEMBER_NETWORK_ENABLED: 'false', BILLING_REQUIRE_EXPLICIT_ENTITLEMENT: 'true' };
  const account = async () => uid ? { ...await db.user.findUniqueOrThrow({ where: { id: uid }, include: { profile: true } }), betaAccess: true } : null;
  const google = { sub: randomUUID(), email: `starter-google-${randomUUID()}@example.invalid`, emailVerified: true, firstName: 'QA', lastName: 'Starter', picture: null };
  let diagnoses = 0;
  const load = pdfRuntime({
    'server-only': {}, '@/lib/prisma': { prisma: db }, '@/lib/auth/account': { getCurrentAccount: account },
    '@/lib/auth/guard': { getUserSession: async () => uid ? { uid } : null },
    '@/lib/auth/password': { hashPassword: async () => 'isolated-test-hash' },
    '@/lib/auth/session': { createUserSession: async () => 'isolated-test-session', USER_SESSION_COOKIE: 'nova-test', SESSION_MAX_AGE: 3600 },
    '@/lib/auth/google': { exchangeCodeForProfile: async () => google, localePrefixFromNext: () => '' },
    '@/lib/referrals/registration': { registerWithReferral: async (data: Parameters<typeof db.user.create>[0]['data']) => { const row = await db.user.create({ data }); ids.push(row.id); return row; } },
    '@/lib/security/http': { browserMutationGuard: () => null },
    '@/lib/rate-limit': { checkRateLimit: async () => ({ ok: true }), clientIp: () => '127.0.0.1', DAY_MS: 86400000, MINUTE_MS: 60000 },
    '@/lib/action-plan/ai': { diagnoseActionPlan: async () => { diagnoses++; return { status: 'ready', diagnosis }; } },
    '@/lib/quiz/result': { getLatestQuizResult: async () => null },
    '@/lib/icp/worksheet-service': { getWorksheetPlanContext: async () => null },
    '@/lib/ai/allowance': { reserveAiUsage: () => { throw Error('First roadmap must not require a manual credit grant'); } },
    '@/lib/api': { ok: (data: unknown, status = 200) => createRequire(import.meta.url)("next/server").NextResponse.json({ data }, { status }), fail: (error: string, status = 400) => Response.json({ error }, { status }), unauthorized: () => Response.json({}, { status: 401 }), failFromError: (error: Error) => Response.json({ error: error.message }, { status: 500 }) },
  }, { process: { ...process, env: environment }, crypto: { randomUUID } });
  const signup = load<typeof import('../src/app/api/auth/signup/route')>('src/app/api/auth/signup/route.ts');
  const oauth = load<typeof import('../src/app/api/auth/google/callback/route')>('src/app/api/auth/google/callback/route.ts');
  const gate = load<typeof import('../src/lib/billing/gate')>('src/lib/billing/gate.ts');
  const diagnose = load<typeof import('../src/app/api/action-plans/diagnose/route')>('src/app/api/action-plans/diagnose/route.ts');
  const generate = load<typeof import('../src/app/api/action-plans/generate/route')>('src/app/api/action-plans/generate/route.ts');
  const flow = load<typeof import('../src/app/api/action-plans/flow/route')>('src/app/api/action-plans/flow/route.ts');
  const body = { locale: 'en', answers: [], personalization: { payingCustomers: '1-5', interviews: 'none', channel: 'referrals', weeklyTime: '3to8', goal: 'validate' }, messages: [], requestId: randomUUID() };
  try {
    const email = `starter-email-${randomUUID()}@example.invalid`;
    const result = await signup.POST({ json: async () => ({ email, password: 'Synthetic-password-123', firstName: 'QA' }) } as never);
    assert.equal(result.status, 201, JSON.stringify(await result.json()));
    const googleRequest = { url: 'https://rollon.com.tw/api/auth/google/callback?state=qa&code=qa', nextUrl: new URL('https://rollon.com.tw/api/auth/google/callback?state=qa&code=qa'), cookies: { get: () => ({ value: JSON.stringify({ state: 'qa', next: '/' }) }) } } as never;
    assert.equal((await oauth.GET(googleRequest)).status, 307);
    assert.equal(ids.length, 2);
    for (const id of ids) {
      uid = id; const current = await account(); assert(current);
      assert.equal(current.plan, 'free'); assert.equal(current.trialPlan, 'pro'); assert.equal(current.trialPolicy, 'spark-14d-v1');
      assert.equal(gate.getEffectivePlan(current as never), 'pro'); assert.equal(current.paypalSubscriptionId, null);
      assert.equal(await db.aiAllowance.count({ where: { userId: id } }), 0);
      const request = { ...body, requestId: randomUUID() };
      const assessed = await diagnose.POST({ json: async () => request } as never);
      assert.equal(assessed.status, 200, JSON.stringify(await assessed.json()));
      const submit = { json: async () => ({ ...request, diagnosis, candidateCount: 5 }) } as never;
      const generated = await generate.POST(submit), json = await generated.json();
      assert.equal(generated.status, 201, JSON.stringify(json));
      assert.equal(json.data.actions.length, 16); assert.equal(json.data.roadmap.milestones.length, 5);
      assert(json.data.nextMoves.length > 0, 'A first priority task must be available');
      assert.equal((await generate.POST(submit)).status, 200);
      assert.equal(await db.actionPlan.count({ where: { userId: id } }), 1, 'Retry must not create duplicate roadmaps');
      const opened = await flow.GET({ nextUrl: new URL('https://rollon.com.tw/api/action-plans/flow?planId=' + json.data.id) } as never);
      assert.equal(opened.status, 200, JSON.stringify(await opened.json()));
      assert.equal(await db.aiAllowance.count({ where: { userId: id } }), 0, 'No manual credits needed for roadmap');
    }
    const original = await db.user.findUniqueOrThrow({ where: { id: ids[1] } });
    assert.equal((await oauth.GET(googleRequest)).status, 307);
    const returning = await db.user.findUniqueOrThrow({ where: { id: ids[1] } });
    assert.equal(returning.trialStartsAt!.toISOString(), original.trialStartsAt!.toISOString());
    assert.equal(returning.trialEndsAt!.toISOString(), original.trialEndsAt!.toISOString());
    assert.equal(ids.length, 2); assert.equal(diagnoses, 2);
    await db.user.update({ where: { id: uid! }, data: { trialEndsAt: new Date(0) } });
    assert.equal((await generate.POST({ json: async () => ({ ...body, diagnosis }) } as never)).status, 403);
  } finally { await db.user.deleteMany({ where: { id: { in: ids } } }); await db.$disconnect(); }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { PrismaClient, type ProspectingOrder } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { pdfRuntime } from './helpers/pdf-runtime';
import type { ResearchCriteria, ExtractedCompany } from '../src/lib/prospecting/research-contract';
import type { ResearchCheckpoint } from '../src/lib/prospecting/research-budget';
import type { ResearchPage } from '../src/lib/prospecting/research';
const criteria: ResearchCriteria = { version:1,offering:'Customer research software',industry:'B2B SaaS buyers',region:'',employeeMin:10,employeeMax:50,exclusions:'',additional:'' };
const site=(n:number)=>`https://buyer${n}.example.com`;
const name=(n:number)=>`B2B Buyer ${n}`;
const html=(n:number)=>`<h1>${name(n)}</h1><p>Our headquarters are in Taipei, Taiwan.</p><p>We develop B2B software for enterprise customers.</p><p>We have 20 employees.</p><form><textarea name="message"></textarea></form><a href="/contact">Contact us</a>`;
const read=async(url:string)=>({url,html:html(Number(url.match(/buyer(\d+)/)?.[1]||0))});
const pages=(n=0)=>['about','contact'].map(p=>({company:name(n),website:site(n),url:site(n)+'/'+p,text:html(n).replace(/<[^>]+>/g,' ')}));
const company=(n=0):ExtractedCompany=>({name:name(n),website:site(n),countrySource:{url:site(n)+'/about',quote:'Our headquarters are in Taipei, Taiwan.'},checks:[{key:'industry',status:'pass',reason:'B2B software company',source:{url:site(n)+'/about',quote:'We develop B2B software for enterprise customers.'}},{key:'market',status:'pass',reason:'Taiwan headquarters',source:{url:site(n)+'/about',quote:'Our headquarters are in Taipei, Taiwan.'}},{key:'employees',status:'pass',reason:'20 employees',source:{url:site(n)+'/about',quote:'We have 20 employees.'}}],employeeRange:{min:20,max:20},contactUrl:site(n)+'/contact',email:null,opening:'Potential software buyer; needs unconfirmed',question:'How do you currently validate customer demand?',draft:'Hello, may I ask how your team researches customer demand?'});
const environment={ANTHROPIC_API_KEY:'mock-not-a-key',PROSPECT_SEARCH_PROVIDER:'anthropic_research'};
function runtime(extra:Record<string,unknown>={}) {return pdfRuntime({'server-only':{},'@/lib/prisma':{prisma:{setting:{findUnique:async()=>null}}},...extra},{process:{env:environment}});}
const mod=runtime()<typeof import('../src/lib/prospecting/research')>('src/lib/prospecting/research.ts');
test('Research separates proven matches from unknown size, rejects fabricated quotes and market contradictions',async()=>{
  assert.equal((await mod.groundResearch({companies:[company()]},'TW',criteria,pages(),read)).companies[0]?.research?.classification,'qualified');
  const unknown=company();unknown.employeeRange=null;unknown.checks[2]={...unknown.checks[2],source:null,status:'unknown'};
  assert.equal((await mod.groundResearch({companies:[unknown]},'TW',criteria,pages(),read)).companies[0]?.research?.classification,'needs_confirmation');
  const fake=company();fake.checks[0].source!.quote='Invented demand and budget';
  assert.equal((await mod.groundResearch({companies:[fake]},'TW',criteria,pages(),read)).companies.length,0);
  assert.equal((await mod.groundResearch({companies:[company()]},'TW',{...criteria,region:'Kaohsiung'},pages(),read)).companies.length,0);
  assert.equal((await mod.groundResearch({companies:[company()]},'US',criteria,pages(),read)).companies.length,0);
  const mismatch=company();mismatch.checks[0].status='fail';assert.equal((await mod.groundResearch({companies:[mismatch]},'TW',criteria,pages(),read)).companies.length,0);
});
test('Research employee ranges must be proven and wholly within the requested range; not guessed from dates or plus signs',async()=>{
  const c=company();c.employeeRange={min:11,max:100};c.checks[2].source!.quote='Our team has 11-100 employees.';
  const wider=async(url:string)=>({url,html:html(0).replace('We have 20 employees.','Our team has 11-100 employees.')});
  assert.equal((await mod.groundResearch({companies:[c]},'TW',criteria,pages(),wider)).companies[0]?.research?.classification,'needs_confirmation');
  c.employeeRange={min:100,max:100};c.checks[2].source!.quote='We have 20 employees.';
  assert.equal((await mod.groundResearch({companies:[c]},'TW',criteria,pages(),read)).companies[0]?.research?.classification,'needs_confirmation');
  c.employeeRange={min:20,max:20};c.checks[2].source!.quote='We have 20+ employees.';
  const plus=async(url:string)=>({url,html:html(0).replace('20 employees','20+ employees')});
  assert.equal((await mod.groundResearch({companies:[c]},'TW',criteria,pages(),plus)).companies[0]?.research?.classification,'needs_confirmation');
  c.employeeRange={min:100,max:100};c.checks[2].source!.quote='We have 100+ employees.';
  const large=async(url:string)=>({url,html:html(0).replace('20 employees','100+ employees')});
  assert.equal((await mod.groundResearch({companies:[c]},'TW',criteria,pages(),large)).companies.length,0);
  c.employeeRange={min:50,max:50};c.checks[2].source!.quote='We have more than 50 employees.';
  const over=async(url:string)=>({url,html:html(0).replace('We have 20 employees.','We have more than 50 employees.')});
  assert.equal((await mod.groundResearch({companies:[c]},'TW',criteria,pages(),over)).companies.length,0);
  c.employeeRange={min:20,max:20};c.checks[2].source!.quote='We have 20 years of experience and 100 employees.';
  const years=async(url:string)=>({url,html:html(0).replace('We have 20 employees.','We have 20 years of experience and 100 employees.')});
  assert.equal((await mod.groundResearch({companies:[c]},'TW',criteria,pages(),years)).companies.length,0);
  const noContact=async(url:string)=>({url,html:html(0).replace(/<form>[\s\S]*?<\/form>/,'')});
  assert.equal((await mod.groundResearch({companies:[company()]},'TW',criteria,pages(),noContact)).companies.length,0);
});
test('Research provider selection is explicit and QA-only rollout never enables other members',()=>{
 const load=pdfRuntime({'server-only':{}},{process:{env:{...environment,PROSPECT_AI_QA_USERS:'qa-a,qa-b'}}});
 const config=load<typeof import('../src/lib/prospecting/research-config')>('src/lib/prospecting/research-config.ts');
 assert.equal(config.researchEnabled('qa-a'),true);assert.equal(config.researchEnabled('someone'),false);assert.equal(config.legacySubmissionsDisabled(),true);
});
test('Workforce evidence distinguishes a company team from a customer headcount', async () => {
  const candidate = company();
  for (const [statement, classification] of [
    ['Our seminar served 20 people.', 'needs_confirmation'],
    ['服務了20人', 'needs_confirmation'],
    ['團隊規模為20人', 'qualified'],
  ]) {
    candidate.checks[2].source!.quote = statement;
    const companyPage = async (url: string) => ({ url, html: html(0).replace('We have 20 employees.', statement) });
    const result = await mod.groundResearch({ companies: [candidate] }, 'TW', criteria, pages(), companyPage);
    assert.equal(result.companies[0]?.research?.classification, classification, statement);
  }
});

test('Worldwide research checks real businesses without imposing an office country', async () => {
  const candidate = company();
  candidate.countrySource.quote = 'We develop B2B software for enterprise customers.';
  candidate.checks[1].source = candidate.countrySource;
  const noOffice = async (url: string) => ({ url, html: html(0).replace('Our headquarters are in Taipei, Taiwan.', '') });
  const worldwide = await mod.groundResearch({ companies: [candidate] }, 'GLOBAL', criteria, pages(), noOffice);
  assert.equal(worldwide.companies[0]?.research?.classification, 'qualified');
  assert.equal(worldwide.companies[0]?.country, 'GLOBAL');
  assert.equal((await mod.groundResearch({ companies: [candidate] }, 'TW', criteria, pages(), noOffice)).rejections.wrong_country, 1);
  candidate.checks[2].source!.quote = 'We are 20 people.';
  const team = async (url: string) => {
    const page = await noOffice(url);
    return { ...page, html: page.html.replace('We have 20 employees.', 'We are 20 people.') };
  };
  assert.equal((await mod.groundResearch({ companies: [candidate] }, 'GLOBAL', criteria, pages(), team)).companies[0]?.research?.classification, 'qualified');
});
test('Outreach channels are flagged as non-geographic while historical criteria remain readable', () => {
  const contract = runtime()<typeof import('../src/lib/prospecting/research-contract')>('src/lib/prospecting/research-contract.ts');
  for (const region of ['Startup communities / linkedin / threads', 'LinkedIn', 'https://www.threads.net', '新創社群', 'Taipei / LinkedIn'])
    assert(contract.regionContainsChannel(region), region);
  for (const region of ['', '台北', 'Tokyo', 'California', 'Greater London', 'Southeast Asia'])
    assert.equal(contract.regionContainsChannel(region), false, region);
  assert(contract.researchCriteriaSchema.safeParse({ ...criteria, region: 'Startup communities / linkedin / threads' }).success);
});

test('Y Combinator workforce binds the active profile, visible size and linked official domain', async () => {
  const profile = 'https://www.ycombinator.com/companies/buyer-zero';
  const candidate = company();
  candidate.checks[2].source = { url: profile, quote: '20 people' };
  const payload = { props: { company: {
    slug: 'buyer-zero', name: candidate.name, website: candidate.website, team_size: 20, ycdc_status: 'Active',
  } } };
  const profileHtml = (size = 20) => '<div data-page="' + JSON.stringify(payload).replaceAll('"', '&quot;') +
    '"></div><span>Team Size:</span><span>' + size + '</span>';
  const employer = mod.employerSize(profile, profileHtml());
  assert.equal(employer?.website, candidate.website);
  assert.equal(employer?.quote, '20 people');
  assert.equal(mod.researchBusinessSite(profile), false);
  const evidence = [...pages(), { company: candidate.name, website: candidate.website, url: profile, text: '20 people' }];
  const verify = async (url: string) => url === profile ? { url, html: profileHtml() } : read(url);
  assert.equal((await mod.groundResearch({ companies: [candidate] }, 'GLOBAL', criteria, evidence, verify)).companies[0]?.research?.classification, 'qualified');
  payload.props.company.website = site(1);
  assert.equal((await mod.groundResearch({ companies: [candidate] }, 'GLOBAL', criteria, evidence, verify)).rejections.unverified_employee_profile, 1);
  payload.props.company.website = candidate.website;
  assert.equal(mod.employerSize(profile, profileHtml(21)), null);
  payload.props.company.ycdc_status = 'Inactive';
  assert.equal(mod.employerSize(profile, profileHtml()), null);
});
const startupRosterHtml = (page: number, companies: unknown[], totalPages = 8) => '<div data-page="' +
  JSON.stringify({ props: { currentPage: page, totalPages, industrySlug: 'saas', companies } }).replaceAll('"', '&quot;') + '"></div>';
const startupRosterCompany = (n: number) => ({ name: name(n), slug: 'buyer-' + n, website: site(n),
  team_size: 20, ycdc_status: 'Active', tags: n % 2 ? ['saas'] : ['saas', 'b2b'] });
test('Worldwide roster discovery bounds pagination and excludes inactive, out-of-range, duplicate and member-blocked companies', async () => {
  const index = runtime()<typeof import('../src/lib/prospecting/employer-index')>('src/lib/prospecting/employer-index.ts');
  const url = index.startupDirectoryUrl;
  const roster = (page: number) => startupRosterHtml(page, [
    ...Array.from({ length: 6 }, (_, i) => startupRosterCompany((page - 1) * 6 + i)),
    startupRosterCompany(0), { ...startupRosterCompany(91), ycdc_status: 'Inactive' },
    { ...startupRosterCompany(92), team_size: 51 }, { ...startupRosterCompany(93), team_size: 9 },
    { ...startupRosterCompany(94), website: 'http://127.0.0.1/private' },
  ]);
  assert.equal(index.startupDirectoryPage('https://other.example/companies/industry/saas', roster(1)), null);
  assert.equal(index.startupDirectoryPage(url + '?page=2', roster(1)), null);
  assert.equal(index.startupDirectoryPage(url + '?redirect=private', roster(1)), null);
  const reads: string[] = [];
  const result = await mod.worldwideEmployerCandidates(criteria, ['buyer1.example.com'], async source => {
    reads.push(source); const page = Number(new URL(source).searchParams.get('page') || '1');
    assert(page <= 5); return { url: source, html: roster(page) };
  });
  assert.equal(reads.length, 5);
  assert.equal(result.length, 14);
  assert.equal(new Set(result.map(c => c.website)).size, result.length);
  assert(result.every(c => c.quote === '20 people' && c.website !== site(1) && !/buyer9[1-4]\./.test(c.website)));
  assert(result.every(c => Number(new URL(c.website).hostname.match(/buyer(\d+)/)![1]) % 2 === 0));
  assert.equal((await mod.worldwideEmployerCandidates(criteria, [], async () => null)).length, 0);
});
test('Worldwide SaaS uses the actual public roster before spending on search and persists employer profile candidates', async () => {
  let saved: Partial<ResearchCheckpoint> = {};
  const research = runtime({
    './contact': { readPublicPage: async (url: string) => ({ url, html: startupRosterHtml(1,
      Array.from({ length: 6 }, (_, i) => startupRosterCompany(i)), 1) }) },
    './research-budget': {
      researchCheckpoint: async () => ({ row: { state: 'running' }, checkpoint: { phase: 'search1' } }),
      saveResearchCheckpoint: async (_id: string, _token: string, patch: Partial<ResearchCheckpoint>) => { saved = patch; },
      paidResearchCall: async () => { throw Error('Roster candidates must be considered before paid web search'); },
    },
  })<typeof import('../src/lib/prospecting/research')>('src/lib/prospecting/research.ts');
  const order = { id: 'global-roster-order', userId: 'ordinary-member', country: 'GLOBAL',
    audienceRequest: { criteria, definition: { exclude_domains: [new URL(site(0)).hostname] } },
  } as unknown as ProspectingOrder;
  assert.equal(await research.researchTick(order, 'lease'), null);
  assert.equal(saved.phase, 'collect1');
  const profiles = saved.profiles1 as { url: string; website: string }[];
  assert.equal(profiles.length, 5);
  assert(profiles.every(p => p.url.startsWith('https://www.ycombinator.com/companies/buyer-') && p.website !== site(0)));
});
test('Worldwide startups with 1-10 people use workforce discovery without rewriting the buyer industry to SaaS', async () => {
  const startupCriteria = { ...criteria, offering: 'Digital accelerator', industry: 'Startups', employeeMin: 1, employeeMax: 10, region: '' };
  let saved: Partial<ResearchCheckpoint> = {};
  const research = runtime({
    './contact': { readPublicPage: async (url: string) => ({ url, html: startupRosterHtml(1,
      Array.from({ length: 6 }, (_, i) => ({ ...startupRosterCompany(i), team_size: i + 1 })), 1) }) },
    './research-budget': {
      researchCheckpoint: async () => ({ row: { state: 'running' }, checkpoint: { phase: 'search1' } }),
      saveResearchCheckpoint: async (_id: string, _token: string, patch: Partial<ResearchCheckpoint>) => { saved = patch; },
      paidResearchCall: async () => { throw Error('Broad startup criteria bypassed the public workforce source'); },
    },
  })<typeof import('../src/lib/prospecting/research')>('src/lib/prospecting/research.ts');
  const order = { id: 'global-startups-order', userId: 'ordinary-member', country: 'GLOBAL',
    audienceRequest: { criteria: startupCriteria, definition: { exclude_domains: [new URL(site(0)).hostname] } },
  } as unknown as ProspectingOrder;
  assert.equal(await research.researchTick(order, 'lease'), null);
  assert.equal(saved.phase, 'collect1');
  const profiles = saved.profiles1 as { quote: string; website: string }[];
  assert.equal(profiles.length, 5);
  assert(profiles.every(p => Number(p.quote.split(' ')[0]) <= 10 && p.website !== site(0)));
  assert.equal(order.audienceRequest && (order.audienceRequest as { criteria: ResearchCriteria }).criteria.industry, 'Startups');
});
test('An independently discovered company becomes unconfirmed when employer indexes disagree on its size', async () => {
  const checkedAt = new Date().toISOString();
  const campus = { name: name(0), website: site(0), url: 'https://cd.nccu.edu.tw/company/view/1592', quote: '10-20' };
  const taiwanJobs = { ...campus, url: 'https://job.taiwanjobs.gov.tw/Internet/jobwanted/company_desc2.aspx?EMPLOYER_ID=123', quote: '8 人' };
  const research = runtime({
    '@/lib/prisma': { prisma: { setting: {
      findUnique: async ({ where }: { where: { key: string } }) => ({
        value: { checkedAt, entries: [where.key.includes('nccu') ? campus : taiwanJobs] },
      }),
    } } },
  })<typeof import('../src/lib/prospecting/research')>('src/lib/prospecting/research.ts');
  const result = await research.groundResearch({ companies: [company()] }, 'TW', criteria, pages(), read);
  assert.equal(result.companies[0]?.research?.classification, 'needs_confirmation');
  assert.match(result.companies[0]?.research?.checks.find(check => check.key === 'employees')?.reason || '', /directories disagree/);
});

test('A live employer page verifies only its own workforce and explicit headquarters with the linked company domain', async () => {
  const url = 'https://cd.nccu.edu.tw/company/view/912';
  const headquarters = '總公司位於臺北內湖科技園區';
  const buyer = company();
  buyer.countrySource = { url, quote: headquarters };
  buyer.checks[1].source = buyer.countrySource;
  buyer.checks[2].source = { url, quote: '20' };
  const evidence = [...pages(), { website: buyer.website, company: buyer.name, url, text: '20 ' + headquarters }];
  const employerPage = (employerWebsite: string, introduction: string) =>
    `<div id="company-metadata"><dl><dt>員工人數：</dt><dd>20</dd><dt>網址：</dt><dd><a href="${employerWebsite}">官網</a></dd></dl></div>` +
    `<div id="company-introduction">我們開發商務軟體。${introduction}。</div><div id="company-vacancy"></div>`;
  const verify = (employerWebsite: string, introduction: string) => mod.groundResearch({ companies: [buyer] }, 'TW', criteria, evidence,
    async page => page === url ? { url, html: employerPage(employerWebsite, introduction) } : read(page));
  const good = await verify(buyer.website, headquarters);
  assert.equal(good.companies[0]?.research?.classification, 'qualified');
  assert.equal((await verify(buyer.website, '客戶的' + headquarters)).rejections.unverified_employer_headquarters, 1);
  assert.equal((await verify(site(1), headquarters)).rejections.unverified_employee_profile, 1);
  const overseas = 'We are headquartered in Singapore with a Taiwan office';
  buyer.countrySource.quote = overseas;
  assert.equal((await verify(buyer.website, overseas)).rejections.unverified_employer_headquarters, 1);
});
test('Directories and social profiles can never become a named buyer website',()=>{
 assert.equal(mod.researchBusinessSite('https://tracxn.com/d/companies/buyer'),false);
 assert.equal(mod.researchBusinessSite('https://findit.sme.gov.tw/en/Startup/abc'),false);
 assert.equal(mod.researchBusinessSite('https://www.linkedin.com/company/buyer'),false);
 assert.equal(mod.researchBusinessSite('https://buyer.example.com'),true);
});
test('Unrequested checklist items do not discard valid buyers; every requested item remains mandatory',async()=>{
 const c=company();c.checks.push({key:'additional',status:'unknown',source:null,reason:'No additional condition requested'});
 assert.equal((await mod.groundResearch({companies:[c]},'TW',criteria,pages(),read)).companies[0]?.research?.classification,'qualified');
 c.checks=c.checks.filter(k=>k.key!=='industry');
 assert.equal((await mod.groundResearch({companies:[c]},'TW',criteria,pages(),read)).companies.length,0);
});
test('One insecure candidate URL cannot discard other independently valid search results',()=>{
 const result=mod.researchShortlist({candidates:[{name:'Valid Buyer',urls:['https://buyer.example.com/about']},{name:'Insecure Buyer',urls:['http://buyer.example.com']},{name:'Mixed Buyer',urls:['http://mixed.example.com','https://mixed.example.com/contact']}]});
 assert.equal(result.length,2);assert.equal(result[0].name,'Valid Buyer');assert.equal(result[1].urls.length,1);
});
test('Discovered source URLs expand the same bounded pool and only an owned homepage can establish buyer identity',async()=>{
 const pool=mod.researchPool([{type:'tool_use',name:'candidate_shortlist',input:{candidates:[]}}],[site(0)+'/about',site(0)+'/contact',site(1)+'/about'],[]);
 assert.equal(pool.length,2);
 const hinted=pages().map(p=>({...p,company:'Discovery title, not the actual company'}));
 assert.equal((await mod.groundResearch({companies:[company()]},'TW',criteria,hinted,read)).companies.length,1);
 const publisher=async(url:string)=>({url,html:url===site(0)?'<title>Industry News Publisher</title>':html(0)});
 assert.equal((await mod.groundResearch({companies:[company()]},'TW',criteria,pages(),publisher)).companies.length,0);
});
test('An explicit numbered street address proves location without requiring an Address label',async()=>{
 const c=company(),quote='14F., No. 128, Minsheng E. Rd., Songshan Dist., Taipei City 105, Taiwan';
 c.countrySource.quote=quote;c.checks[1].source!.quote=quote;
 const address=async(url:string)=>({url,html:html(0).replace('Our headquarters are in Taipei, Taiwan.',quote)});
 assert.equal((await mod.groundResearch({companies:[c]},'TW',criteria,pages(),address)).companies.length,1);
});
test('Research spending is metered using the actual search or extraction model',()=>{
 const meter=runtime()<typeof import('../src/lib/prospecting/research-budget')>('src/lib/prospecting/research-budget.ts');
 const usage={input_tokens:80000,output_tokens:8000,cache_creation_input_tokens:0,cache_read_input_tokens:0,server_tool_use:{web_search_requests:0}} as never;
 assert.equal(meter.researchUsageCost(usage,'claude-haiku-5-5'),12000);
 assert.equal(meter.researchUsageCost(usage,'claude-sonnet-5-5'),240000);
});
test('Second-round discovery uses bounded named-company queries and excludes already assessed names',()=>{
 const queries=mod.namedResearchQueries(['Known Buyer','New Buyer A','New Buyer A','New Buyer B','New Buyer C','New Buyer D','New Buyer E','New Buyer F','New Buyer G'],'TW',['Known Buyer Ltd.']);
 assert.equal(queries.length,2);assert(queries[0].includes('"New Buyer A"'));assert(queries[0].includes('Taiwan'));assert(!queries.join(' ').includes('Known Buyer'));assert(!queries.join(' ').includes('New Buyer G'));
});
test('A short Taiwan SaaS round uses new official pages and reserve candidates to fill five verified places', async () => {
  const criteriaWithExclusions = { ...criteria, exclusions: 'Agencies and consultants' };
  const assess = (i: number) => {
    const buyer = company(i);
    buyer.checks.push({ key: 'exclusions', status: 'pass', reason: 'Own B2B software', source: buyer.checks[0].source });
    return buyer;
  };
  const employer = (i: number) => ({ name: name(i), website: site(i), url: `https://cd.nccu.edu.tw/company/view/${100 + i}`, quote: '20' });
  const firstEmployer = employer(0);
  const nextEmployer = employer(1);
  const rankedLower = employer(20);
  const indexed = {
    checkedAt: new Date().toISOString(),
    entries: [firstEmployer, nextEmployer, ...Array.from({ length: 14 }, (_, i) => employer(i + 3)), rankedLower],
  };
  const firstParty = site(2) + '/about';
  const pricing = site(20).replace('https://', 'https://www.') + '/pricing';
  const unavailableProduct = site(1) + '/products';
  const alreadyChecked = site(0) + '/about';
  const salesPage = new URL('/contact/sales', pricing).href;
  const legalPage = site(0) + '/legal/terms';
  const pending = assess(0);
  pending.checks[3] = { ...pending.checks[3], status: 'unknown', source: null };
  const first = await mod.groundResearch({ companies: [pending] }, 'TW', criteriaWithExclusions, pages(), read);
  assert.equal(first.companies[0]?.research?.classification, 'needs_confirmation');
  const resolved = assess(0);
  resolved.countrySource.url = legalPage;
  resolved.checks[1].source!.url = legalPage;
  resolved.checks[3].source = { url: legalPage, quote: 'We develop B2B software for enterprise customers.' };
  const assessed = assess(20);
  assessed.countrySource.url = pricing;
  assessed.checks[0].source!.url = pricing;
  assessed.checks[1].source!.url = pricing;
  assessed.checks[2].source = { url: rankedLower.url, quote: rankedLower.quote };
  assessed.checks[3].source = assessed.checks[0].source;
  assessed.contactUrl = null;
  const unsupported = assess(2);
  unsupported.checks[0].source!.quote = 'A fabricated company product';
  const assessment = [{ type: 'tool_use', name: 'assess_buyers', input: { companies: [unsupported, assessed, resolved, ...[3, 4, 5].map(assess)] } }];
  const discovered = [
    { type: 'web_search_tool_result', urls: [firstParty, pricing, salesPage, unavailableProduct, alreadyChecked, legalPage] },
    { type: 'tool_use', name: 'candidate_shortlist', input: { candidates: [
      { name: name(0), urls: [alreadyChecked] },
      { name: name(2), urls: [firstParty] },
      { name: name(20), urls: [pricing] },
      { name: name(1), urls: [unavailableProduct] },
    ] } },
  ];
  const checkpoint: ResearchCheckpoint = {
    phase: 'search2', profiles1: [firstEmployer], pages1: pages(), raw1: { companies: [pending] }, accepted: first.companies,
  };
  const paidStages: string[] = [];
  const realContact = runtime()<typeof import('../src/lib/prospecting/contact')>('src/lib/prospecting/contact.ts');
  const research = runtime({
    '@/lib/prisma': { prisma: {
      setting: { findUnique: async ({ where }: { where: { key: string } }) => where.key.includes('nccu') ? { value: indexed } : null },
      prospectingResearchSpend: { findUniqueOrThrow: async () => ({ costMicros: 0 }) },
    } },
    './contact': { ...realContact, readPublicPage: async (url: string) => {
      if (url === unavailableProduct || url === site(20) + '/contact' || url === new URL('/contact', pricing).href) return null;
      const page = await read(url);
      return { ...page, html: page.html + '<a href="/about">About</a>' };
    } },
    './research-budget': {
      researchCheckpoint: async () => ({ row: { state: 'running' }, checkpoint }),
      saveResearchCheckpoint: async (_id: string, _lease: string, patch: ResearchCheckpoint) => Object.assign(checkpoint, patch),
      paidResearchCall: async (_id: string, _lease: string, stage: string) => {
        paidStages.push(stage);
        const saved = { content: stage === 'search2' ? discovered : assessment, costMicros: 0 };
        checkpoint.calls = { ...checkpoint.calls, [stage]: saved };
        return saved;
      },
    },
  })<typeof import('../src/lib/prospecting/research')>('src/lib/prospecting/research.ts');
  const order = { id: 'test', country: 'TW', description: 'Taiwan B2B SaaS startups', audienceRequest: {
    criteria: criteriaWithExclusions, definition: { exclude_domains: [] },
  } } as unknown as ProspectingOrder;
  await research.researchTick(order, 'test-lease');
  assert.equal(checkpoint.phase, 'collect2');
  assert.deepEqual(paidStages, ['search2']);
  await research.researchTick(order, 'test-lease');
  assert.equal(checkpoint.phase, 'check2');
  assert.deepEqual(paidStages, ['search2', 'extract2']);
  const collected = checkpoint.pages2 as { url: string; website: string; text: string }[];
  assert(collected.some(p => p.url === nextEmployer.url));
  assert(collected.some(p => p.url === nextEmployer.website));
  assert(collected.some(p => p.url === firstParty));
  assert(collected.some(p => p.url === pricing && p.website === rankedLower.website));
  assert(collected.some(p => p.url === rankedLower.url && p.website === rankedLower.website && p.text.endsWith(rankedLower.quote)));
  assert.equal(new Set(collected.map(p => p.website)).size, 14);
  assert.equal(collected.filter(p => p.url === alreadyChecked).length, 1);
  assert(collected.some(p => p.url === legalPage));
  const result = await research.researchTick(order, 'test-lease');
  assert.equal(result?.companies.length, 5);
  assert(result?.companies.every(c => c.research?.classification === 'qualified'));
  assert.equal(result.companies.find(c => c.website === rankedLower.website)?.contact.value, salesPage);
  assert.equal(result.companies.filter(c => c.website === resolved.website).length, 1);
  assert.equal(result.rejections.unverified_quote, 1);
  assert.deepEqual(paidStages, ['search2', 'extract2']);
});
test('Durable research admission, paid checkpoints, unknown costs and qualification billing', {skip:!process.env.ROLL_REWARDS_TEST_DATABASE_URL},async t=>{
 const connectionString=process.env.ROLL_REWARDS_TEST_DATABASE_URL!;const url=new URL(connectionString);assert(['localhost','127.0.0.1','[::1]'].includes(url.hostname)&&url.pathname.startsWith('/roll_rewards_qa'));
 const db=new PrismaClient({adapter:new PrismaPg({connectionString,max:6})});const users:string[]=[],orders:string[]=[];let calls=0, partial=false, crash=false, zero=false, countFailure=false, invalidExtraction=false;
 const realContact=runtime()<typeof import('../src/lib/prospecting/contact')>('src/lib/prospecting/contact.ts');
 type Call={tools:{name:string}[];model:string;thinking?:{type:string};tool_choice?:{type:string}};
 const validateModel=(p:Call)=>{if(p.model==='claude-sonnet-5-5'){assert.equal(p.thinking?.type,'between_tools');assert.equal(p.tool_choice?.type,'auto');}};
 class Fake {messages={countTokens:async(p:Call)=>{validateModel(p);if(countFailure)throw Object.assign(Error("Unauthorized private key"),{status:401});return {input_tokens:1000};},create:async(p:Call)=>{validateModel(p);calls++;if(crash)throw Error('private secret');const search=p.tools.some(t=>t.name==='web_search');if(invalidExtraction&&!search)throw Object.assign(Error('Rejected'),{status:400,requestID:'req-test-rejected',error:{error:{type:'invalid_request_error',message:'Unsupported parameter sk-ant-test-private'}}});return {content:search?[{type:'web_search_tool_result',content:Array.from({length:zero?0:5},(_,i)=>({url:site(i)+'/about'}))},{type:'tool_use',name:'candidate_shortlist',input:{candidates:Array.from({length:zero?0:5},(_,i)=>({name:name(i),urls:[site(i)+'/about']}))}}]:[{type:'tool_use',name:'assess_buyers',input:{companies:Array.from({length:5},(_,i)=>{const c=company(i);if(partial&&i>=2){c.employeeRange=null;c.checks[2]={...c.checks[2],status:'unknown',source:null};}return c;})}}],usage:{input_tokens:1000,output_tokens:500,server_tool_use:{web_search_requests:search?2:0}},_request_id:'test-trace'};}};}
 const load=runtime({'@/lib/prisma':{prisma:db},'@anthropic-ai/sdk':Fake,'@/lib/prospecting/schedule':{invalidateProspectingSchedule(){}},'@/lib/network/access':{features:async()=>({prospects:true}),networkAccount:async()=>({effectivePlan:'business'})},'./contact':{...realContact,readPublicPage:read}});
 const service=load<typeof import('../src/lib/prospecting/service')>('src/lib/prospecting/service.ts'),worker=load<typeof import('../src/lib/prospecting/worker')>('src/lib/prospecting/worker.ts'),budget=load<typeof import('../src/lib/prospecting/research-budget')>('src/lib/prospecting/research-budget.ts');
 async function create(){const u=await db.user.create({data:{email:`research-${randomUUID()}@example.invalid`,plan:'business'}});users.push(u.id);return u.id;}
 const body=()=>({requestId:randomUUID(),provider:'anthropic_research' as const,pricingVersion:1,revision:0,country:'TW',description:'Taiwan B2B SaaS companies',criteria,count:5 as const});
 async function tick(uid:string,id:string){await db.prospectingOrder.update({where:{id},data:{nextAttemptAt:new Date(0)}});await worker.runProspecting(uid);}
 try {
 await t.test('Retiring Omrade refunds unsubmitted orders but preserves uncertain previous submissions for reconciliation',async()=>{
  const oldEnv={OMRADE_API_KEY:'test-never-sent',OMRADE_ENABLED:'true'};
  const oldLoad=pdfRuntime({'server-only':{},'@/lib/prisma':{prisma:db},'@/lib/prospecting/schedule':{invalidateProspectingSchedule(){}},'@/lib/network/access':{features:async()=>({prospects:true}),networkAccount:async()=>({effectivePlan:'business'})}},{process:{env:oldEnv}});
  const oldService=oldLoad<typeof import('../src/lib/prospecting/service')>('src/lib/prospecting/service.ts');
  const globalUid=await create();
  await assert.rejects(oldService.createProspectOrder(globalUid,{...body(),country:'GLOBAL',provider:'omrade'}),/Worldwide search requires AI/);
  assert.equal(await db.prospectingOrder.count({where:{userId:globalUid}}),0);
  for(const submitted of [false,true]){
   const uid=await create(),o=await oldService.createProspectOrder(uid,{...body(),provider:'omrade'});orders.push(o.id);
   if(submitted)await db.prospectingOrder.update({where:{id:o.id},data:{submittedAt:new Date()}});
   const before=calls;await tick(uid,o.id);assert.equal(calls,before);
   const v=await service.getProspectOrder(uid,o.id);assert.equal(v.status,submitted?'reconciling':'failed');assert.equal(v.tokenFee?.status,submitted?'reserved':'released');
  }
 });
 await t.test('An outreach channel in the region is rejected before creating an order, budget or token hold',async()=>{
  const uid=await create(),before=calls;
  await assert.rejects(service.createProspectOrder(uid,{...body(),criteria:{...criteria,region:'Startup communities / linkedin / threads'}}),/outreach channels, not locations/);
  assert.equal(await db.prospectingOrder.count({where:{userId:uid}}),0);
  assert.equal(await db.prospectingWorkspace.count({where:{userId:uid}}),0);
  assert.equal(await db.tokenReservation.count({where:{userId:uid}}),0);
  assert.equal(calls,before);
 });
 await t.test('Same request keeps one order and five qualified companies capture once',async()=>{
  const uid=await create(),b=body();const o=await service.createProspectOrder(uid,b);orders.push(o.id);assert.equal((await service.createProspectOrder(uid,b)).id,o.id);
  for(let i=0;i<3;i++)await tick(uid,o.id);
  const v=await service.getProspectOrder(uid,o.id);assert.equal(v.usable,5);assert.equal(v.qualifiedCount,5);assert.equal(v.tokenFee?.status,'captured');assert.equal(calls,2);
  await worker.recheckProspectOrder(uid,o.id);assert.equal(calls,2);assert.equal((await service.getProspectOrder(uid,o.id)).tokenFee?.status,'captured');
 });
 await t.test('Crash after paid checkpoint reuses the same result without a second paid search',async()=>{
  const uid=await create(),o=await service.createProspectOrder(uid,body());orders.push(o.id);
  const token=randomUUID();await db.prospectingOrder.update({where:{id:o.id},data:{leaseToken:token}});
  const before=calls, params={model:'claude-haiku-5-5',max_tokens:6000,messages:[],tools:[{type:'web_search_20250305',name:'web_search',max_uses:2}]} as never;
  const first=await budget.paidResearchCall(o.id,token,'search1',params);
  assert.deepEqual(JSON.parse(JSON.stringify(await budget.paidResearchCall(o.id,token,'search1',params))),JSON.parse(JSON.stringify(first)));assert.equal(calls,before+1);
  await db.prospectingOrder.update({where:{id:o.id},data:{leaseToken:null}});
  for(let i=0;i<3;i++)await tick(uid,o.id);
  assert.equal(calls,before+2);assert.equal((await service.getProspectOrder(uid,o.id)).qualifiedCount,5);
 });
 await t.test('An ordinary member can submit worldwide research and receive five verified companies in the initial delivery',async()=>{
  const uid=await create();
  const snapshot=await service.prospectSnapshot(uid);
  assert.equal(snapshot.workspace.country,'GLOBAL');
  const globalBody={...body(),country:'GLOBAL',description:'B2B SaaS companies worldwide'};
  const order=await service.createProspectOrder(uid,globalBody);orders.push(order.id);
  const before=calls;
  for(let i=0;i<3;i++)await tick(uid,order.id);
  const delivered=await service.getProspectOrder(uid,order.id);
  assert.equal(delivered.status,'completed');
  assert.equal(delivered.country,'GLOBAL');
  assert.equal(delivered.qualifiedCount,5);
  assert.equal(delivered.usable,5);
  assert.equal(delivered.tokenFee?.status,'captured');
  assert.equal(calls,before+2);
  const saved=await db.prospectingOrder.findUniqueOrThrow({where:{id:order.id}});
  const audience=saved.audienceRequest as {definition:{countries:string[]}};
  assert.deepEqual(audience.definition.countries,[]);
 });
 await t.test('Authorization failure before generation costs zero and releases member and platform holds',async()=>{
  countFailure=true;const uid=await create(),o=await service.createProspectOrder(uid,body());orders.push(o.id);const before=calls;
  await tick(uid,o.id);countFailure=false;assert.equal(calls,before);
  const v=await service.getProspectOrder(uid,o.id);assert.equal(v.status,'failed');assert.equal(v.tokenFee?.status,'released');assert(!JSON.stringify(v).includes('private key'));
  const spend=await db.prospectingResearchSpend.findUniqueOrThrow({where:{orderId:o.id}});assert.equal(spend.costMicros,0);assert.equal(spend.heldMicros,0);
 });
 await t.test('No grounded candidates completes with zero delivery and returns the hold without filler',async()=>{
  zero=true;const uid=await create(),o=await service.createProspectOrder(uid,body());orders.push(o.id);const before=calls;
  for(let i=0;i<6;i++)await tick(uid,o.id);zero=false;
  const v=await service.getProspectOrder(uid,o.id);assert.equal(v.usable,0);assert.equal(v.delivered,0);assert.equal(v.tokenFee?.status,'released');assert.equal(calls,before+2);
 });
 await t.test('A definite API format rejection preserves search cost, releases holds and exposes a redacted reason with trace',async()=>{
  const uid=await create(),o=await service.createProspectOrder(uid,body());orders.push(o.id);await tick(uid,o.id);
  const before=await db.prospectingResearchSpend.findUniqueOrThrow({where:{orderId:o.id}});
  invalidExtraction=true;await tick(uid,o.id);invalidExtraction=false;
  const v=await service.getProspectOrder(uid,o.id),after=await db.prospectingResearchSpend.findUniqueOrThrow({where:{orderId:o.id}});
  assert.equal(v.status,'failed');assert.equal(v.tokenFee?.status,'released');assert.equal(v.requestId,'req-test-rejected');assert(v.error?.includes('Unsupported parameter'));assert(!v.error?.includes('sk-ant-test-private'));
  assert.equal(after.costMicros,before.costMicros);assert(after.costMicros>0);assert.equal(after.heldMicros,0);assert.equal(after.state,'cancelled');
 });
 await t.test('Two qualified plus three unconfirmed retain leads and refund; no late capture on recheck',async()=>{
  partial=true;const uid=await create(),o=await service.createProspectOrder(uid,body());orders.push(o.id);
  for(let i=0;i<6;i++)await tick(uid,o.id);
  const v=await service.getProspectOrder(uid,o.id);assert.equal(v.usable,5);assert.equal(v.qualifiedCount,2);assert.equal(v.pendingCount,3);assert.equal(v.tokenFee?.status,'released');
  const before=calls;await worker.recheckProspectOrder(uid,o.id);assert.equal(calls,before);assert.equal((await service.getProspectOrder(uid,o.id)).tokenFee?.status,'released');
  const spend=await db.prospectingResearchSpend.findUniqueOrThrow({where:{orderId:o.id}});assert(spend.costMicros>0);assert.equal(spend.heldMicros,0);
 });
 await t.test('Uncertain paid call holds platform money even after member refund and account cleanup',async()=>{
  crash=true;const uid=await create(),o=await service.createProspectOrder(uid,body());orders.push(o.id);await tick(uid,o.id);const before=calls;await tick(uid,o.id);assert.equal(calls,before);
  assert.equal((await service.getProspectOrder(uid,o.id)).tokenFee?.status,'released');await db.user.delete({where:{id:uid}});
  const spend=await db.prospectingResearchSpend.findUniqueOrThrow({where:{orderId:o.id}});assert.equal(spend.state,'unknown');assert.equal(spend.heldMicros,3000000);
 });
 await t.test('An uncertain second call retains the first verified companies and shows the original error', async () => {
  partial = true;
  crash = false;
  const uid = await create();
  const order = await service.createProspectOrder(uid, body());
  orders.push(order.id);
  for (let phase = 0; phase < 3; phase++) await tick(uid, order.id);
  crash = true;
  await tick(uid, order.id);
  crash = false;
  partial = false;
  const view = await service.getProspectOrder(uid, order.id);
  assert.equal(view.status, 'completed');
  assert.equal(view.qualifiedCount, 2);
  assert.equal(view.tokenFee?.status, 'released');
  assert.match(view.error || '', /AI research failed/);
  const spend = await db.prospectingResearchSpend.findUniqueOrThrow({ where: { orderId: order.id } });
  assert.equal(spend.state, 'unknown');
  assert.equal(spend.heldMicros, 3000000);
  assert.equal((await worker.recheckProspectOrder(uid, order.id)).qualifiedCount, 2);
 });
 await t.test('Monthly cap is enforced transactionally before any member Token hold',async()=>{
  const left=(await budget.researchBudget(db as never)).remainingMicros, id=randomUUID();orders.push(id);await db.prospectingResearchSpend.create({data:{orderId:id,period:new Date().toISOString().slice(0,7),costMicros:left-4000000,heldMicros:0,state:'settled'}});
  crash=false;const applicants=await Promise.all([create(),create()]);
  const outcomes=await Promise.allSettled(applicants.map(uid=>service.createProspectOrder(uid,body())));
  assert.equal(outcomes.filter(r=>r.status==='fulfilled').length,1);for(const r of outcomes)if(r.status==='fulfilled')orders.push(r.value.id);
  const uid=await create();await assert.rejects(service.createProspectOrder(uid,body()),/budget/);assert.equal(await db.tokenReservation.count({where:{userId:uid}}),0);
  assert((await budget.researchBudget(db as never)).remainingMicros<3000000);
 });
 }finally{await db.user.deleteMany({where:{id:{in:users}}});await db.prospectingResearchSpend.deleteMany({where:{orderId:{in:orders}}});await db.$disconnect();}
});

test('Different employer profiles remain distinct and size must match the live field and linked company', async () => {
  const url = 'https://www.yourator.co/companies/buyer0';
  const other = 'https://www.yourator.co/companies/buyer1';
  assert.equal(mod.researchPool([], [url, other], []).length, 2);
  const c = company();
  c.checks[2].source = { url, quote: '20 人' };
  const profile = (website: string) => '<p class="basic-info__icon--scale">20 人</p><a href="' + website + '"><i class="fa-solid fa-globe"></i></a>';
  const evidence = [...pages(), { company: c.name, website: c.website, url, text: '20 人' }];
  for (const domain of [site(0), site(1)]) {
    const result = await mod.groundResearch({ companies: [c] }, 'TW', criteria, evidence,
      async u => u === url ? { url, html: profile(domain) } : read(u));
    assert.equal(result.companies.length, domain === site(0) ? 1 : 0);
  }
});

test('Employer size observations expire after 72 hours and reject future dates or unrelated profile URLs', () => {
  const { currentEmployerIndex, employerSourceKey, fintechSpaceKey } = runtime()<typeof import('../src/lib/prospecting/employer-index')>('src/lib/prospecting/employer-index.ts');
  const checkedAt = '2026-11-30T12:00:00.000Z';
  const row = { name: name(0), url: 'https://www.yourator.co/companies/buyer0', website: site(0), quote: '20 人' };
  const data = { checkedAt, entries: [row] };
  assert.ok(currentEmployerIndex(data, Date.parse(checkedAt)));
  assert.equal(currentEmployerIndex(data, Date.parse(checkedAt) + 73 * 3600000), null);
  assert.equal(currentEmployerIndex(data, Date.parse(checkedAt) - 1), null);
  assert.equal(currentEmployerIndex({ ...data, entries: [{ ...row, url: site(0) }] }, Date.parse(checkedAt)), null);
  const profile = { ...row, url: 'https://www.fintechspace.com.tw/zh-hant/fintech_team/buyer0/', sourceUpdatedAt: '2026-09-22' };
  const outdated = { ...profile, url: profile.url.replace('buyer0', 'buyer1'), website: site(1), sourceUpdatedAt: '2024-10-15' };
  assert.equal(employerSourceKey(profile.url), fintechSpaceKey);
  assert.deepEqual(currentEmployerIndex({ checkedAt, entries: [profile, outdated] }, Date.parse(checkedAt))?.entries, [profile]);
  const undated = { ...profile, sourceUpdatedAt: undefined };
  assert.equal(currentEmployerIndex({ checkedAt, entries: [undated] }, Date.parse(checkedAt)), null);
});

test('An overseas parent with a Taipei branch cannot qualify as a Taiwan-based startup', async () => {
  const c = company();
  c.checks[1].reason = 'Local branch in Taipei, headquartered in Singapore.';
  const grounded = await mod.groundResearch({companies: [c]}, 'TW', criteria, pages(), read, 'Taiwan-based SaaS startups');
  assert.equal(grounded.rejections.foreign_headquarters, 1);
});

test('Source excerpts retain intact emoji and remain PostgreSQL JSONB compatible after clipping', () => {
  assert.equal(mod.storageText("A\u0000B😀C\ud800D"), "A B😀C\uFFFDD");
});

test('Official evidence pages cover contact, identity and legal notices within three distinct navigations', () => {
  const root = "https://buyer.example/";
  const links = ["#contact", "/contact", "/contact#address", "/contact/form", "/about", "/privacy", "https://unrelated.example/about"];
  const html = links.map(href => '<a href="' + href + '">link</a>').join("");
  assert.deepEqual(Array.from(mod.researchDetailLinks(root, html, root)), [root+"contact",root+"about",root+"privacy"]);
});

test('An official declared trading name can match exactly one language of a bilingual brand', async () => {
  const c = { ...company(), name: '測試雲 SkyTools (測試股份有限公司)' };
  const branded = (brand: string) => async (url: string) => ({ url, html: '<meta property="og:site_name" content="' + brand + '">' + html(0) });
  assert.equal((await mod.groundResearch({ companies: [c] }, 'TW', criteria, pages(), branded('SkyTools'))).companies.length, 1);
  assert.equal((await mod.groundResearch({ companies: [c] }, 'TW', criteria, pages(), branded('Sky'))).companies.length, 0);
});

test('A bilingual brand in the assessment matches a single-language title for the indexed legal employer', async () => {
  const candidate = { ...company(), name: '參考數位股份有限公司 (SkyTools 星雲記帳)' };
  const employer = { name: '參考數位股份有限公司', url: 'https://cd.nccu.edu.tw/company/view/123', website: candidate.website, quote: '20' };
  const evidence = [...pages(), { company: employer.name, website: employer.website, url: employer.url, text: employer.quote }];
  const research = runtime({ '@/lib/prisma': { prisma: { setting: {
    findUnique: async () => ({ value: { checkedAt: new Date().toISOString(), entries: [employer] } }),
  } } } })<typeof import('../src/lib/prospecting/research')>('src/lib/prospecting/research.ts');
  const branded = (title: string) => async (url: string) => ({
    url, html: '<title>' + title + '</title>' + html(0).replace(name(0), 'Cloud software'),
  });
  const check = (title: string, input = candidate) => research.groundResearch({ companies: [input] }, 'TW', criteria, evidence, branded(title));
  assert.equal((await check('星雲記帳｜雲端帳務')).companies[0]?.research?.classification, 'qualified');
  assert.equal((await check('SkyTools')).companies[0]?.research?.classification, 'qualified');
  assert.equal((await check('Other brand')).rejections.unproven_company_identity, 1);
  assert.equal((await check('星雲記帳', { ...candidate, name: '其他公司 (SkyTools 星雲記帳)' })).rejections.unproven_company_identity, 1);
});

test('A company can prove its legal identity on an official About page when the homepage carries a product name', async () => {
  const candidate = company();
  const employer = { name: candidate.name, url: 'https://cd.nccu.edu.tw/company/view/123', website: candidate.website, quote: '20' };
  const evidence = [...pages(), { company: candidate.name, website: candidate.website, url: employer.url, text: employer.quote }];
  const research = runtime({ '@/lib/prisma': { prisma: { setting: {
    findUnique: async () => ({ value: { checkedAt: new Date().toISOString(), entries: [employer] } }),
  } } } })<typeof import('../src/lib/prospecting/research')>('src/lib/prospecting/research.ts');
  const identity = async (url: string) => ({ url, html: url.endsWith('/about') ? html(0) : html(0).replace(name(0), 'Different product name') });
  assert.equal((await research.groundResearch({ companies: [candidate] }, 'TW', criteria, evidence, identity)).companies.length, 1);
  assert.equal((await research.groundResearch({ companies: [candidate] }, 'TW', criteria, pages(), identity)).rejections.unproven_company_identity, 1);
  const quotePages = async (url: string) => ({ url, html: html(0).replace(name(0), 'Different product name') + '<p>One customer is ' + name(0) + '</p>' });
  assert.equal((await research.groundResearch({ companies: [candidate] }, 'TW', criteria, evidence, quotePages)).rejections.unproven_company_identity, 1);
});

test('A current registered office is verified only for the exact legal name and domain from an approved employer profile', async () => {
  const employer = { name: '示範雲股份有限公司', url: 'https://www.fintechspace.com.tw/zh-hant/fintech_team/example/', website: site(0), quote: '20 人', sourceUpdatedAt: new Date().toISOString().slice(0, 10) };
  const address = '臺北市中正區南海路1號13樓';
  const row = { Company_Name: employer.name, Company_Location: address, Company_Status_Desc: '核准設立' };
  let registryAvailable = true;
  const load: typeof fetch = async input => {
    const url = new URL(String(input));
    assert.equal(url.origin, 'https://data.gcis.nat.gov.tw');
    assert.equal(url.searchParams.get('$filter'), 'Company_Name like 示範雲股份有限公司 and Company_Status eq 01');
    if (!registryAvailable) return new Response(null, { status: 504 });
    return Response.json([row]);
  };
  const research = pdfRuntime({ 'server-only': {}, '@/lib/prisma': { prisma: { setting: {
    findUnique: async () => ({ value: { checkedAt: new Date().toISOString(), entries: [employer] } }),
  } } } }, { fetch: load, process: { env: environment } })<typeof import('../src/lib/prospecting/research')>('src/lib/prospecting/research.ts');
  const registry = await research.registeredOffice(employer.name);
  assert.equal(registry?.address, address);
  assert.equal(await research.registeredOffice('美商示範雲股份有限公司'), null);
  const candidate = company();
  candidate.countrySource = { url: registry!.url, quote: address };
  candidate.checks[1].source = candidate.countrySource;
  const evidence = [...pages(), { company: employer.name, website: site(0), url: employer.url, text: employer.quote },
    { company: employer.name, website: site(0), url: registry!.url, text: address }];
  assert.equal((await research.groundResearch({ companies: [candidate] }, 'TW', criteria, evidence, read)).companies[0]?.research?.classification, 'qualified');
  const branded = async (url: string) => ({ url, html: html(0).replace(name(0), 'Product brand') });
  assert.equal((await research.groundResearch({ companies: [{ ...candidate, name: employer.name }] }, 'TW', criteria, evidence, branded)).companies[0]?.research?.classification, 'qualified');
  assert.equal((await research.groundResearch({ companies: [{ ...candidate, name: '不同公司股份有限公司' }] }, 'TW', criteria, evidence, branded)).rejections.unproven_company_identity, 1);
  registryAvailable = false;
  const recorded: ResearchPage[] = evidence.map(page => page.url === registry!.url
    ? { ...page, registration: { address, checkedAt: registry!.checkedAt } } : page);
  const retained = await research.groundResearch({ companies: [{ ...candidate, name: employer.name }] }, 'TW', criteria, recorded, branded);
  assert.equal(retained.companies[0]?.research?.classification, 'qualified');
  assert(retained.companies[0]?.evidence.some(ref => ref.source_url === registry!.url && ref.observed_at === registry!.checkedAt));
  for (const changes of [
    { registration: { address, checkedAt: '2000-01-01T00:00:00Z' } },
    { registration: { address: '臺北市中正區南海路2號', checkedAt: registry!.checkedAt } },
    { company: '其他公司股份有限公司' },
  ]) {
    const invalid: ResearchPage[] = recorded.map(page => page.url === registry!.url ? { ...page, ...changes } : page);
    assert.equal((await research.groundResearch({ companies: [candidate] }, 'TW', criteria, invalid, read)).rejections.unverified_registered_office, 1);
  }
  registryAvailable = true;
  row.Company_Name = '名稱不同股份有限公司';
  assert.equal((await research.groundResearch({ companies: [candidate] }, 'TW', criteria, evidence, read)).rejections.unverified_registered_office, 1);
  assert.equal((await research.groundResearch({ companies: [candidate] }, 'TW', criteria, evidence.filter(page => page.url !== employer.url), read)).rejections.untrusted_source, 1);
});

test('A short first round reassesses omitted indexed software companies before delivery', async () => {
  const evidence: ResearchPage[] = Array.from({ length: 6 }, (_, index) =>
    pages(index).map(page => ({ ...page, text: page.text + ' Subscription plans for companies.' }))).flat();
  for (const index of [4, 5]) evidence.push({
    company: name(index), website: site(index), url: 'https://cd.nccu.edu.tw/company/view/' + (800 + index), text: '20',
  });
  const initial = { companies: Array.from({ length: 4 }, (_, index) => company(index)) };
  const checkpoint: ResearchCheckpoint = { phase: 'check1', raw1: initial, pages1: evidence };
  const stages: string[] = [];
  const contact = runtime()<typeof import('../src/lib/prospecting/contact')>('src/lib/prospecting/contact.ts');
  const research = runtime({
    '@/lib/prisma': { prisma: {
      setting: { findUnique: async () => null },
      prospectingResearchSpend: { findUniqueOrThrow: async () => ({ costMicros: 121000 }) },
    } },
    './contact': { ...contact, readPublicPage: read },
    './research-budget': {
      researchCheckpoint: async () => ({ row: { state: 'running' }, checkpoint }),
      saveResearchCheckpoint: async (_id: string, _lease: string, patch: ResearchCheckpoint) => Object.assign(checkpoint, patch),
      paidResearchCall: async (_id: string, _lease: string, stage: string, input: { messages: {content: string}[] }) => {
        stages.push(stage);
        const state = JSON.parse(input.messages[0].content) as { pages: ResearchPage[] };
        assert.deepEqual([...new Set(state.pages.map(p => p.website))], [site(4), site(5)]);
        return { content: [{ type: 'tool_use', name: 'assess_buyers', input: { companies: [company(4), company(5)] } }] };
      },
    },
  })<typeof import('../src/lib/prospecting/research')>('src/lib/prospecting/research.ts');
  const order = { id: 'same-order', country: 'TW', description: 'Taiwan-based SaaS',
    audienceRequest: { criteria, definition: { exclude_domains: [] } },
  } as unknown as ProspectingOrder;
  await research.researchTick(order, 'test-lease');
  assert.equal(checkpoint.phase, 'collect2');
  assert.equal(stages.length, 0);
  await research.researchTick(order, 'test-lease');
  assert.equal(checkpoint.phase, 'check2');
  assert.deepEqual(stages, ['extract2']);
  const result = await research.researchTick(order, 'test-lease');
  assert.equal(checkpoint.phase, 'done');
  assert.equal(result?.companies.length, 5);
  assert(result?.companies.every(c => c.research?.classification === 'qualified'));
  assert.deepEqual(stages, ['extract2']);
});

test('An unsupported exclusion quote requires retrievable first-party proof from the verified software operator', async () => {
  const candidate = { ...company(), name: '星圖科技股份有限公司' };
  const pricing = candidate.website + '/pricing';
  const terms = candidate.website + '/terms';
  const unsupported = { url: pricing, quote: 'Enterprise 最適合' };
  candidate.checks.push({ key: 'exclusions', status: 'pass', reason: 'A software product company', source: unsupported });
  const employer = { name: candidate.name, url: 'https://cd.nccu.edu.tw/company/view/345', website: candidate.website, quote: '20' };
  const evidence = [...pages(), ...[pricing, terms, employer.url].map(url => ({ company: candidate.name, website: candidate.website, url, text: '' }))];
  const exclusions = 'Agencies, consultancies, accelerators, media, government and large incumbent corporations';
  const termsQuote = '星圖軟體是由「星圖科技股份有限公司」（以下簡稱「星圖」）提供。';
  const research = runtime({ '@/lib/prisma': { prisma: { setting: {
    findUnique: async () => ({ value: { checkedAt: new Date().toISOString(), entries: [employer] } }),
  } } } })<typeof import('../src/lib/prospecting/research')>('src/lib/prospecting/research.ts');
  const siteRead = (operator = termsQuote, plan = 'NT$ 599 / 月') => async (url: string) => ({
    url, html: html(0).replace(name(0), candidate.name) + (url === pricing ? '<p>' + plan + '</p>' : url === terms ? '<p>' + operator + '</p>' : ''),
  });
  const verified = await research.groundResearch({ companies: [candidate] }, 'TW', { ...criteria, exclusions }, evidence, siteRead());
  assert.equal(verified.companies[0]?.research?.classification, 'qualified');
  assert.equal(verified.companies[0]?.research?.checks.at(-1)?.source?.url, terms);
  assert(verified.companies[0]?.evidence.some(ref => ref.criterion === termsQuote));
  assert(!verified.companies[0]?.evidence.some(ref => ref.criterion === unsupported.quote));
  for (const [rule, mock] of [
    [exclusions, siteRead(termsQuote.replace(candidate.name, '合作廠商有限公司'))],
    [exclusions, siteRead(termsQuote, '一次性專案報價')],
    [exclusions + ', teams with government clients', siteRead()],
  ] as const) {
    const result = await research.groundResearch({ companies: [candidate] }, 'TW', { ...criteria, exclusions: rule }, evidence, mock);
    assert.equal(result.rejections.unverified_quote, 1);
  }
});

test('A public business email is verified on the official page that actually published it', async () => {
  const c = { ...company(), email: 'sales@buyer-mail.example' };
  const evidence = pages().map(p => p.url.endsWith('/about') ? { ...p, text: p.text + ' ' + c.email } : p);
  const verify = async (url: string) => ({ url, html: html(0) + (url.endsWith('/about') ? '<p>' + c.email + '</p>' : '') });
  const result = await mod.groundResearch({ companies: [c] }, 'TW', criteria, evidence, verify);
  assert.equal(result.companies[0]?.contact.source, site(0)+'/about');
  assert.equal(result.companies[0]?.contact.value, c.email);
});

test('TaiwanJobs headcounts bind to the exact employer profile, linked domain, field and observation time', async () => {
  const url = 'https://job.taiwanjobs.gov.tw/Internet/jobwanted/company_desc2.aspx?EMPLOYER_ID=123';
  const checkedAt = new Date().toISOString();
  const row = { name: name(0), website: site(0), url, quote: '20 人' };
  const { currentEmployerIndex, taiwanJobsKey, campusKey, fintechSpaceKey, annualReportKey, socialInnovationKey } = runtime()<typeof import('../src/lib/prospecting/employer-index')>('src/lib/prospecting/employer-index.ts');
  const data = { checkedAt, entries: [row] };
  assert.ok(currentEmployerIndex(data));
  assert.equal(currentEmployerIndex({ ...data, entries: [row, { ...row, url: 'https://www.yourator.co/companies/x' }] }), null);
  assert.equal(currentEmployerIndex({ ...data, entries: [{ ...row, url: url + '&redirect=x' }] }), null);
  assert.equal(mod.researchBusinessSite(url), false);
  assert.equal(mod.researchPool([], [url, url + '4'], []).length, 2);
  const source = runtime({ '@/lib/prisma': { prisma: { setting: { findUnique: async ({where}: {where:{key:string}}) => {
    if ([campusKey, fintechSpaceKey, annualReportKey, socialInnovationKey].some(key => key === where.key)) return null;
    assert.equal(where.key, taiwanJobsKey);
    return { value: data };
  } } } } })<typeof import('../src/lib/prospecting/research')>('src/lib/prospecting/research.ts');
  const c = company();
  c.checks[2].source = { url, quote: row.quote };
  c.employeeRange = null; // Provider can omit the redundant range even when it cites the exact official count.
  const evidence = [...pages(), { company: c.name, website: c.website, url, text: row.quote }];
  const result = await source.groundResearch({companies:[c]}, 'TW', criteria, evidence, read);
  assert.equal(result.companies[0]?.research?.classification, 'qualified');
  c.checks[2].source.quote = '21 人';
  assert.equal((await source.groundResearch({companies:[c]}, 'TW', criteria, evidence, read)).rejections.unverified_employee_profile, 1);
});

test('Privacy-only mailboxes cannot qualify as business contacts, even when the model supplies them', async () => {
  const c = { ...company(), email: 'contact@buyer0.example.com', contactUrl: null };
  const policy = site(0) + '/privacy-policy/';
  const evidence = [...pages(), {company:c.name, website:c.website, url:policy, text:c.email}];
  const verify = async (url:string) => ({url, html:html(0).split('<form>')[0] + (url === policy ? c.email : '')});
  assert.equal((await mod.groundResearch({companies:[c]}, 'TW', criteria, evidence, verify)).companies.length, 0);
});

test('NCCU employer-reported intervals are bound to the directory, domain and exact published field', async () => {
  const url = 'https://cd.nccu.edu.tw/company/view/100';
  const c = company();
  const row = {url, name:c.name, website:c.website, quote:'10-20'};
  const data = { checkedAt:new Date().toISOString(), entries:[row] };
  const {currentEmployerIndex, employeeBounds, campusKey} = runtime()<typeof import('../src/lib/prospecting/employer-index')>('src/lib/prospecting/employer-index.ts');
  assert.ok(currentEmployerIndex(data));
  assert.equal(employeeBounds('110,'), null);
  assert.equal(employeeBounds('50-10'), null);
  assert.equal(mod.researchBusinessSite(url), false);
  const source = runtime({'@/lib/prisma': { prisma: { setting: {
    findUnique: async ({where}: {where:{key:string}}) => where.key === campusKey ? {value:data} : null,
  } } }})<typeof import('../src/lib/prospecting/research')>('src/lib/prospecting/research.ts');
  const evidence = [...pages(), {company:c.name, website:c.website, url, text:row.quote}];
  c.checks[2].source = {url, quote:row.quote};
  c.employeeRange = null;
  const verify = () => source.groundResearch({companies:[c]}, 'TW', {...criteria, employeeMin:10}, evidence, read);
  assert.equal((await verify()).companies[0]?.research?.classification,'qualified');
  row.website = site(1);
  assert.equal((await verify()).rejections.unverified_employee_profile,1);
});

test('SaaS evidence in the middle of a long product page survives both input limits', () => {
  const quote = 'Our subscription software is available to businesses in Taiwan.';
  const full = 'x'.repeat(15000) + quote + 'y'.repeat(15000);
  const limited = mod.researchExcerpt(mod.researchExcerpt(full,9000),1200);
  assert.ok(limited.includes(quote));
  assert.ok(limited.length <= 1200);
});

test('Annual-report workforce evidence requires a fresh dated headcount from the registered issuer', async () => {
  const { annualReportKey, disputedAnnualReport, currentEmployerIndex } = runtime()<typeof import('../src/lib/prospecting/employer-index')>('src/lib/prospecting/employer-index.ts');
  const issuer = '極風雲創股份有限公司';
  const website = 'https://www.twister5.com.tw';
  const url = 'https://assets.twister5.com.tw/live/assets/annual-report.pdf#page=72';
  const snapshot = { checkedAt: new Date().toISOString(), entries: [{ name: issuer, website, url, quote: '44 人', sourceUpdatedAt: new Date(Date.now() - 180 * 86400000).toISOString().slice(0, 10) }] };
  const entry = snapshot.entries[0];
  assert.ok(currentEmployerIndex(snapshot));
  for (const wrong of [{ website: site(0) }, { name: '無關企業股份有限公司' }, { quote: '40-50 人' }, { sourceUpdatedAt: '2020-05-25' }, { url: url.replace('#page=72', '') }]) {
    assert.equal(currentEmployerIndex({ ...snapshot, entries: [{ ...entry, ...wrong }] }), null);
  }
  const source = runtime({'@/lib/prisma':{prisma:{setting:{findUnique:async ({ where }: {where:{key:string}}) => where.key === annualReportKey ? { value: snapshot } : null}}}})
    <typeof import('../src/lib/prospecting/research')>('src/lib/prospecting/research.ts');
  const build = (domain: string) => {
    const c = company();
    c.name = issuer;
    c.website = domain;
    c.countrySource.url = domain + '/about';
    c.contactUrl = domain + '/contact';
    c.checks[0].source!.url = c.countrySource.url;
    c.checks[1].source!.url = c.countrySource.url;
    c.checks[2].source = { url, quote: entry.quote };
    c.employeeRange = { min: 44, max: 44 };
    const officialHtml = html(0).replaceAll(name(0), issuer);
    const evidence = [c.countrySource.url, c.contactUrl, url].map(url => ({ url, website: domain, company: issuer, text: url === entry.url ? entry.quote : officialHtml }));
    return source.groundResearch({ companies: [c] }, 'TW', criteria, evidence, async requested => {
      assert.notEqual(requested, url);
      return { url: requested, html: officialHtml };
    });
  };
  const result = await build(website);
  assert.equal(result.companies[0]?.research?.classification, disputedAnnualReport(entry) ? 'needs_confirmation' : 'qualified');
  assert.match(result.companies[0]?.research?.checks.find(check => check.key === 'employees')?.reason || '', /公司年報，員工數截至|員工規模有出入/);
  assert.equal((await build(site(0))).rejections.unverified_employee_profile, 1);
});

test('Reviewed social innovation facts expire without another dated review', () => {
  const { socialInnovationKey, employerSourceKey, currentEmployerIndex } = runtime()<typeof import('../src/lib/prospecting/employer-index')>('src/lib/prospecting/employer-index.ts');
  const url = 'https://startup.sme.gov.tw/sitaiwan/Home/Org?Fid=1111';
  const asOf = Date.parse('2026-12-03T12:00:00Z');
  const row = { name: name(0), website: site(0), url, quote: '20', sourceUpdatedAt: '2026-11-01' };
  const snapshot = { checkedAt: '2026-12-01T12:00:00Z', entries: [row] };
  assert.equal(employerSourceKey(url), socialInnovationKey);
  assert.equal(mod.researchBusinessSite(url), false);
  assert.ok(currentEmployerIndex(snapshot, asOf));
  assert.equal(currentEmployerIndex(snapshot, asOf + 29 * 86400000), null);
  assert.equal(currentEmployerIndex({ ...snapshot, entries: [{ ...row, sourceUpdatedAt: '2025-05-01' }] }, asOf), null);
  assert.equal(currentEmployerIndex({ ...snapshot, entries: [{ ...row, url: url + '#unrelated' }] }, asOf), null);
});

test('Free recheck restores compact employee evidence from the same assessment and withholds disputed sizes', async () => {
  const exclusions = 'Agencies, consultancies, accelerators, media, government and large incumbent corporations';
  const numbered = (n: number, website = site(n)) => {
    const c = company(n);
    const onSite = (url: string) => url.replace(site(n), website);
    c.website = website;
    c.countrySource.url = onSite(c.countrySource.url);
    c.contactUrl = onSite(c.contactUrl!);
    for (const check of c.checks) check.source!.url = onSite(check.source!.url);
    c.checks.push({ ...c.checks[0], key: 'exclusions' });
    return c;
  };
  const saved = [numbered(0), numbered(1), numbered(2), numbered(3, 'https://www.bqool.com'), numbered(4, 'https://inraytek.com')];
  const restored = [numbered(5), numbered(6)];
  const directory = restored.map((c, i) => ({
    name: c.name + '股份有限公司', website: c.website, quote: i ? '10' : '30',
    url: `https://startup.sme.gov.tw/sitaiwan/Home/Org?Fid=${500 + i}`, sourceUpdatedAt: new Date().toISOString().slice(0, 10),
  }));
  restored.forEach((c, i) => {
    c.employeeRange = { min: Number(directory[i].quote), max: Number(directory[i].quote) };
    c.checks[2].source = { url: directory[i].url, quote: directory[i].quote };
  });
  restored[1].checks[3] = { key: 'exclusions', status: 'unknown', reason: 'Public sector customers', source: null };
  restored[1].checks[0].source!.url = site(6) + '/products';
  const roster = [...saved, ...restored];
  const evidence = [
    ...roster.flatMap((c, i) => pages(i).map(p => ({ ...p, website: c.website, url:p.url.replace(site(i), c.website) }))),
    ...directory.map(row => ({ company: row.name, website: row.website, url: row.url, text: row.quote })),
    { company: name(6), website: site(6), url: site(6) + '/products', text: 'Subscription plans' },
  ];
  const realContact = runtime()<typeof import('../src/lib/prospecting/contact')>('src/lib/prospecting/contact.ts');
  const research = runtime({
    '@/lib/prisma': { prisma: {
      setting: { findUnique: async ({ where }: { where: { key: string } }) => where.key.includes('social-innovation')
        ? { value: { checkedAt: new Date().toISOString(), entries: directory } } : null },
      prospectingResearchSpend: { findUnique: async ({ where }: { where: { orderId: string } }) => {
        assert.equal(where.orderId, 'same-order');
        return { state: 'settled', checkpoint: { calls: { extract1: { content: [
          { type: 'tool_use', name: 'assess_buyers', input: { companies: roster } },
        ] } } } };
      } },
    } },
    './contact': { ...realContact, readPublicPage: async (url: string) => {
      assert(!url.startsWith('https://startup.sme.gov.tw/'));
      const n = roster.findIndex(c => url.startsWith(c.website));
      if (n === -1) return null;
      let body = html(n);
      if (n === 6 && url.endsWith('/about')) body = body.replace(`<h1>${name(n)}</h1>`, `<title>${name(n)}</title><h1>An independent software company based in Taiwan</h1>`);
      if (n === 6 && url.endsWith('/products')) body += '<p>Subscription plans for organizations.</p>';
      return { url, html: body };
    } },
  })<typeof import('../src/lib/prospecting/research')>('src/lib/prospecting/research.ts');
  const order = { id: 'same-order', country: 'TW', description: 'Taiwan-based B2B SaaS startups',
    audienceRequest: { criteria: { ...criteria, exclusions } }, providerResult: { raw: saved, pages: evidence },
  } as unknown as ProspectingOrder;
  const result = await research.recheckResearch(order);
  assert.deepEqual(Array.from(result.companies.slice(0, 5), c => c.name), [0, 1, 2, 5, 6].map(name));
  assert(result.companies.slice(0, 5).every(c => c.research?.classification === 'qualified' && c.contact.kind === 'page'));
  assert(result.companies.slice(5).every(c => c.research?.classification === 'needs_confirmation'));
  assert.match(result.companies[5].research?.checks[2]?.source?.url || '', /cake\.me/);
  const custom = await research.recheckResearch({
    ...order, audienceRequest: { criteria: { ...criteria, exclusions: exclusions + ', teams with government clients' } },
  });
  assert.equal(custom.companies.find(c => c.name === name(6))?.research?.classification, 'needs_confirmation');
});

test('Official contact embeds require a matching, published inquiry form with a visible message field', async () => {
  const { publishedHubSpotInquiry } = runtime()<typeof import('../src/lib/prospecting/contact')>('src/lib/prospecting/contact.ts');
  const id = '01234567-abcd-abcd-abcd-0123456789ab';
  const html = `<script>hbspt.forms.create({region:'na2',portalId:'123',formId:'${id}'})</script>`;
  const form = {portalId:123,guid:id,isPublished:true,formFieldGroups:[{fields:[{name:'email',hidden:false},{name:'message',hidden:false}]}]};
  const load: typeof fetch = async url => {
    assert.equal(url,`https://forms-na2.hsforms.com/embed/v3/form/123/${id}/json`);
    return Response.json({form});
  };
  assert.equal(await publishedHubSpotInquiry(html,load),true);
  const legacy = html.replace("'na2'", "'na1'");
  const path = `/embed/v3/form/123/${id}/json`;
  for (const target of [`https://forms-na2.hsforms.com${path}`, `https://forms-na2.hsforms.com${path}?other=1`, `https://unrelated.example${path}`]) {
    const good = target === `https://forms-na2.hsforms.com${path}`;
    let requests = 0;
    const redirected: typeof fetch = async input => {
      if (++requests === 1) return new Response(null, { status: 302, headers: { location: target } });
      return load(input);
    };
    assert.equal(await publishedHubSpotInquiry(legacy, redirected), good);
    assert.equal(requests, good ? 2 : 1);
  }
  form.formFieldGroups[0].fields[1].hidden=true;
  assert.equal(await publishedHubSpotInquiry(html,load),false);
  form.isPublished=false;
  assert.equal(await publishedHubSpotInquiry(html,load),false);
});

test('Industry and exclusion selections control which employer categories can occupy discovery slots', () => {
  assert.equal(mod.employerCategoryExcluded('某管理顧問股份有限公司','SaaS startups','consultancies'),true);
  assert.equal(mod.employerCategoryExcluded('某管理顧問股份有限公司','IT consultancies',''),false);
  assert.equal(mod.employerCategoryExcluded('某基金會','台灣新創',''),true);
  assert.equal(mod.employerCategoryExcluded('某基金會','教育基金會',''),false);
  assert.equal(mod.researchBusinessSite('https://bit.ly/abc'),false);
});

export const meta = {
  name: 'company-build',
  description: 'Product company, stage 2: build an approved plan. Builders, then testing with a capped fix loop; security, design and review steps run only when the size or the change calls for them. Stops before shipping.',
  whenToUse: 'Started by /go only after Amr approved the plan from company-plan, with his approval words passed in.',
  phases: [
    { title: 'Build', detail: 'one specialist per slice, in parallel; developer joins them' },
    { title: 'Test', detail: 'qa (with gstack qa-only) and role smoke tests; fixer up to 2 rounds, then the loop breaker' },
    { title: 'Secure', detail: 'security sweep, logins and data review (with gstack cso), privacy, test integrity' },
    { title: 'Polish', detail: 'designer (with gstack design-review), then the senior' },
    { title: 'Judge', detail: 'gstack review, then head of product writes his report' },
  ],
}

// args: { project, plan, approvedWords, today, size, slices: [{ name, files, kind }],
//         pageChanged, personalData, logins, roles, fixerModel: 'sonnet'|'opus' (opus only if he approved) }
const A = args || {}
if (!A.project || !A.plan || !A.approvedWords || !A.today) {
  return { verdict: 'BLOCKED', summary: 'Build not started: no approved plan. He approves the plan before any build.', agentsUsed: 0 }
}

const MAX_AGENTS = 24
const MAX_FIX_ROUNDS = 2
let used = 0
// front-desk notes (his gate answers) were accepted as an arg but reached no agent.
const RULES = `Project folder: ${A.project}. Today: ${A.today}. Approved plan: ${A.plan}. His approval: "${A.approvedWords}".${A.notes ? `
FRONT DESK NOTES (his answers at the gate; they win over the plan where they differ): ${A.notes}` : ''}
Read PROJECT.md, docs/LESSONS.md, and GLOSSARY.md and docs/adr/ if they exist, first.
HARD STOPS: never send anything; never delete anything; never move money; never guess a number, date or ID;
live systems are look-only - build and test on a copy, never press Save, Submit, Delete, Send, Activate or Reveal on a real system;
never push, merge, ship or deploy (no git push, no gstack-ship, gstack-land-and-deploy or gstack-canary);
no personal data in logs, tests or lessons. Spending stop: 3 failed attempts or 20 minutes stuck = BLOCKED.`
const OUT = {
  type: 'object', additionalProperties: false,
  required: ['verdict', 'summary', 'path', 'forNext'],
  properties: {
    verdict: { enum: ['PASS', 'FAIL', 'BLOCKED', 'NEEDS-AMR'] },
    summary: { type: 'string' }, path: { type: 'string' }, forNext: { type: 'string' },
  },
}
const SENIOR = {
  type: 'object', additionalProperties: false,
  required: ['verdict', 'decision', 'summary', 'changes'],
  properties: {
    verdict: { enum: ['PASS', 'FAIL', 'BLOCKED', 'NEEDS-AMR'] },
    decision: { enum: ['approved', 'changes', 'rejected'] },
    summary: { type: 'string' }, changes: { type: 'array', items: { type: 'string' } },
  },
}
async function run(role, prompt, opts) {
  if (used >= MAX_AGENTS) return { verdict: 'BLOCKED', summary: `Agent cap of ${MAX_AGENTS} reached`, path: '', forNext: '' }
  used++
  const o = { agentType: role, schema: opts.schema || OUT, label: opts.label, phase: opts.phase }
  if (opts.model) o.model = opts.model
  const r = await agent(`${RULES}\n\n${prompt}`, o)
  return r || { verdict: 'BLOCKED', summary: `${role} stopped or failed`, path: '', forNext: '' }
}
const halt = (stage, r, note) => ({ stage, verdict: r.verdict, summary: r.summary, note, agentsUsed: used, next: 'Nothing has been pushed, deployed or sent.' })
const stopNow = r => !r || r.verdict === 'BLOCKED' || r.verdict === 'NEEDS-AMR'
const fixerModel = A.fixerModel === 'opus' ? 'opus' : 'sonnet'

// One check, with the capped repair loop: fixer up to 2 rounds, then qa-watcher once, then him.
async function checkAndRepair(checker, prompt, label, phaseName, model) {
  let r = await run(checker, prompt, { label, phase: phaseName, model })
  for (let round = 1; r.verdict === 'FAIL' && round <= MAX_FIX_ROUNDS; round++) {
    const fix = await run('fixer', `Close each finding with the smallest change and a test that fails without it. Round ${round} of ${MAX_FIX_ROUNDS}.\nFindings from ${checker}:\n${r.summary}`, { label: `fix ${round}: ${label}`, phase: phaseName, model: fixerModel })
    if (stopNow(fix)) return fix
    r = await run(checker, `Narrow recheck: is each finding CLOSED or STILL OPEN, and did the fix break anything? Run the suite.\nFindings:\n${r.summary}\nFixer:\n${fix.summary}`, { label: `recheck ${round}: ${label}`, phase: phaseName, model })
  }
  if (r.verdict === 'FAIL') {
    const unstick = await run('qa-watcher', `Two fix rounds did not close these. Find why the approach keeps failing, then apply the smallest fix (max 3 files, 40 lines) or say it needs a decision.\n${r.summary}`, { label: `loop breaker: ${label}`, phase: phaseName })
    if (stopNow(unstick)) return unstick
    r = await run(checker, `Final recheck after the loop breaker.\n${unstick.summary}`, { label: `final: ${label}`, phase: phaseName, model })
    if (r.verdict === 'FAIL') return { verdict: 'NEEDS-AMR', summary: `Still failing after ${MAX_FIX_ROUNDS} fix rounds and the loop breaker:\n${r.summary}`, path: r.path, forNext: '' }
  }
  return r
}

phase('Build')
const BUILDER = { frontend: 'frontend-engineer', database: 'migration-engineer', api: 'integration-engineer', payments: 'payments-billing-engineer', arabic: 'frontend-engineer', automation: 'automation-engineer', code: 'developer' }
const buildModel = A.size === 'S' ? 'sonnet' : undefined  // undefined = each agent's own model
const slices = (A.slices && A.slices.length) ? A.slices : [{ name: 'all', files: [], kind: 'code' }]
const built = await parallel(slices.map(s => () => run(
  BUILDER[s.kind] || 'developer',
  `Build slice "${s.name}" of the plan. Touch only: ${(s.files || []).join(', ') || 'the files the plan names'}. Other builders may be editing other slices right now. Use the tdd skill: write each test first and watch it fail, then write the code that makes it pass. Run the suite and the build.`,
  { label: `build: ${s.name}`, phase: 'Build', model: buildModel })))
for (const b of built) if (!b || b.verdict !== 'PASS') return halt('build', b || { verdict: 'BLOCKED', summary: 'a builder stopped' })
let notes = built.map((b, i) => `[${slices[i].name}] ${b.summary}`).join('\n')
// "not everything needs this whole workflow". Every step below runs only
// when the size or a flag calls for it.
const L = A.size === 'L'
if (slices.length > 1) {
  const join = await run('developer', `Join the slices and fix only mismatches between them. Full suite and build must be green.\n${notes}`, { label: 'developer: join', phase: 'Build', model: buildModel })
  if (join.verdict !== 'PASS') return halt('join', join)
  notes += `\n[joined] ${join.summary}`
}

phase('Test')
const tests = [() => checkAndRepair('qa', `Try to break this build. Run every Verify line in the plan, the suite, the build and the health check. If there is a page or app to open, run gstack-qa-only too.\n${notes}`, 'qa', 'Test', 'sonnet')]
if (A.roles || A.logins) tests.push(() => checkAndRepair('smoke-test-engineer', `Smoke-test every user role in PROJECT.md, including what each role must be refused.\n${notes}`, 'roles', 'Test'))
const tested = await parallel(tests)
for (const t of tested) if (!t || t.verdict !== 'PASS') return halt('test', t || { verdict: 'BLOCKED', summary: 'a tester stopped' })
notes += '\n' + tested.map(t => `[tested] ${t.summary}`).join('\n')

phase('Secure')
const sec = []
if (L || A.logins || A.secrets || A.personalData) sec.push(() => checkAndRepair('ai-code-security-auditor', `Sweep this build for leaked keys, open tables, unsafe prompts and missing server checks.\n${notes}`, 'security sweep', 'Secure'))
if (L) sec.push(() => checkAndRepair('test-integrity', `Would these tests go red if the features they protect stopped working? Mutate, observe, revert.\n${notes}`, 'test integrity', 'Secure'))
if (A.logins) sec.push(() => checkAndRepair('security-rls-reviewer', `Review logins, roles and data access in this build, and run gstack-cso.\n${notes}`, 'logins and data', 'Secure'))
if (A.personalData) sec.push(() => checkAndRepair('privacy-reviewer', `Check what this build stores, shows and sends. Make the real requests with no session.\n${notes}`, 'privacy', 'Secure'))
const secured = await parallel(sec)
for (const s of secured) if (!s || s.verdict !== 'PASS') return halt('secure', s || { verdict: 'BLOCKED', summary: 'a reviewer stopped' })
// The head of product must see what security and privacy found, or it reports them as not done.
notes += '\n' + secured.map(s => `[secured] ${s.summary}`).join('\n')

let design = null
if (A.pageChanged) {
  phase('Polish')
  let d = await run('ui-ux-designer', `Place the new feature in the page, then run gstack-design-review and fix what it finds. Change the least you can. Nothing safety-related gets quieter.\n${notes}`, { label: 'designer', phase: 'Polish' })
  if (d.verdict !== 'PASS') return halt('polish', d)
  let s = await run('ui-ux-senior', `Judge the whole page after the designer. Designer:\n${d.summary}`, { label: 'senior', phase: 'Polish', schema: SENIOR })
  if (s.decision === 'changes') {
    d = await run('ui-ux-designer', `Make exactly these changes and nothing else:\n${(s.changes || []).join('\n')}`, { label: 'designer: changes', phase: 'Polish' })
    if (d.verdict !== 'PASS') return halt('polish', d)
    s = await run('ui-ux-senior', `Confirm these changes were made exactly:\n${(s.changes || []).join('\n')}\nDesigner:\n${d.summary}`, { label: 'senior: again', phase: 'Polish', schema: SENIOR })
  }
  if (s.decision !== 'approved') return halt('polish', { verdict: 'NEEDS-AMR', summary: s.summary }, s.decision === 'rejected' ? 'The senior rejected the placement: this goes back to company-plan as a product decision.' : 'The senior still wants changes after one round.')
  design = s.summary
}

if (A.size === 'S') {
  // Small: QA passing is the finish line. The main session reports to him; no extra reviewers.
  return { verdict: 'PASS', forAmr: notes, agentsUsed: used, next: 'Small change: QA passed. Nothing has been pushed, deployed or sent.' }
}

phase('Judge')
const review = await checkAndRepair('adversarial-reviewer', L
  ? `Run the gstack-review skill on this change (code review before shipping), then apply the completion lens. Read-only.\n${notes}`
  : `Review this change before it is called done: apply the completion and refute lenses. Do not run gstack skills. Read-only.\n${notes}`,
  L ? 'gstack review' : 'review', 'Judge')
if (review.verdict !== 'PASS') return halt('review', review)
const hop = await run('head-of-product', `Is this what he asked for, is the last thing shipped being used, what is unproven, what does it cost when wrong? Write his report: Done / Doing next / Need from you, under 200 words, plain words, anything broken or risky in the first line. Append to docs/SHIPPED.md.\nBuild:\n${notes}\nDesign:\n${design || 'no page change'}\nReview:\n${review.summary}`, { label: 'head of product', phase: 'Judge' })
return { verdict: hop.verdict, forAmr: hop.summary, agentsUsed: used, next: 'Ship only on his word (gstack-ship). Nothing has been pushed, deployed or sent.' }

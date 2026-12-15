export const meta = {
  name: 'company-plan',
  description: 'Product company, stage 1: ground, plan (with gstack spec and autoplan) and independently check one piece of work. Stops at a plan for Amr to approve. Never builds.',
  whenToUse: 'Started by /go for a new project or any build bigger than a one-line fix. Amr approves the plan before company-build runs.',
  phases: [
    { title: 'Ground', detail: 'project card for a new project; architecture, data and privacy lanes only when needed' },
    { title: 'Plan', detail: 'product-planner runs gstack spec, writes docs/plans/<slug>.md, runs gstack autoplan' },
    { title: 'Check', detail: 'adversarial-reviewer tries to refute the plan' },
  ],
}

// args: { project, ask, askWords, today, size: 'S'|'M'|'L', kind: 'feature'|'new-project',
//         charterNotes, database: bool, newSource: bool, personalData: bool }
const A = args || {}
if (!A.project || !A.ask || !A.today) {
  return { verdict: 'BLOCKED', summary: 'Plan not started: project folder, the ask, or today\'s date is missing.', agentsUsed: 0 }
}
if (A.kind === 'new-project' && !A.charterNotes) {
  return { verdict: 'BLOCKED', summary: 'New project not started: his answers to the starting questions are missing.', agentsUsed: 0 }
}

const MAX_AGENTS = 8
let used = 0
const RULES = `Project folder: ${A.project}. Today: ${A.today}.
Read ${A.project}/PROJECT.md, ${A.project}/docs/BRIEF.md, ${A.project}/docs/LESSONS.md, ${A.project}/GLOSSARY.md and ${A.project}/docs/adr/ first (if they exist).
Use the glossary's words with the glossary's meaning.
HARD STOPS: never send anything; never delete anything; never move money; never guess a number, date or ID - write "not known";
live systems are look-only (open, read, cancel); no personal data in any file you write; never push, merge, ship or deploy.
You do not build. Spending stop: 20 minutes.`
const OUT = {
  type: 'object', additionalProperties: false,
  required: ['verdict', 'summary', 'path', 'forNext'],
  properties: {
    verdict: { enum: ['PASS', 'FAIL', 'BLOCKED', 'NEEDS-AMR'] },
    summary: { type: 'string' }, path: { type: 'string' }, forNext: { type: 'string' },
  },
}
async function run(role, prompt, opts) {
  if (used >= MAX_AGENTS) return { verdict: 'BLOCKED', summary: `Agent cap of ${MAX_AGENTS} reached`, path: '', forNext: '' }
  used++
  const o = { agentType: role, schema: OUT, label: opts.label, phase: opts.phase }
  if (opts.model) o.model = opts.model
  const r = await agent(`${RULES}\n\n${prompt}`, o)
  return r || { verdict: 'BLOCKED', summary: `${role} stopped or failed`, path: '', forNext: '' }
}
const halt = (stage, r) => ({ stage, verdict: r.verdict, summary: r.summary, path: r.path, agentsUsed: used })
const stop = r => r.verdict !== 'PASS'

phase('Ground')
if (A.kind === 'new-project') {
  const card = await run('product-planner', `NEW PROJECT. From his answers below, write PROJECT.md (what it is, who uses it, user roles, stack, build and test commands or "none yet", protected files, which source wins for which fact, personal data held), CHARTER.md (half a page: purpose, users, never-break rules, what done means), docs/BRIEF.md (where we are, next step) and an empty docs/LESSONS.md. Facts you cannot confirm are "not known". Do not run gstack skills for this step.\nHis answers:\n${A.charterNotes}`, { label: 'project card', phase: 'Ground' })
  if (stop(card)) return halt('card', card)
}
// lanes and planner never received charterNotes on a feature ask, so a decision he had
// already made in chat (a send permission) was re-raised twice as missing. Notes now ride along.
const NOTES = A.charterNotes ? `\n\nFRONT DESK NOTES (the main session holds his own words; treat as settled unless the data contradicts them, and say so if it does):\n${A.charterNotes}` : ''
const lanes = []
if (A.database) lanes.push(() => run('supabase-architect', `This ask needs data storage: ${A.ask}. Propose tables, relationships, roles and access rules, and the rollback plan. Write it to docs/plans/ and return the path. Do not apply anything.${NOTES}`, { label: 'architect', phase: 'Ground' }))
if (A.newSource) lanes.push(() => run('data-steward', `A new source is part of this ask: ${A.ask}. Sweep it against what the project already reads. Report ids and counts, never values.${NOTES}`, { label: 'data-steward', phase: 'Ground' }))
if (A.personalData) lanes.push(() => run('privacy-reviewer', `This ask touches personal data: ${A.ask}. Say which fields may be read, stored and shown, and which must not.${NOTES}`, { label: 'privacy', phase: 'Ground' }))
const ground = lanes.length ? await parallel(lanes) : []
for (const g of ground) if (!g || g.verdict !== 'PASS') return halt('ground', g || { verdict: 'BLOCKED', summary: 'a grounding lane stopped' })
const groundNotes = ground.filter(Boolean).map(g => `${g.summary}${g.path ? ` (${g.path})` : ''}`).join('\n---\n')

phase('Plan')
const planModel = A.size === 'S' ? 'sonnet' : 'opus'
let plan = await run('product-planner', `Write the plan for: ${A.ask}\n\nSize: ${A.size || 'M'}.\nFindings to respect:\n${groundNotes || 'none'}${NOTES}\n${A.size === 'L' ? 'First run the gstack-spec skill to make the ask precise. Write the plan to docs/plans/<slug>.md. Then run the gstack-autoplan skill on it and fold its decisions in.' : 'Write the plan to docs/plans/<slug>.md. Do not run gstack skills: this ask is not size L. Keep the plan as short as the change.'} If the plan makes a decision that is hard to reverse, surprising without context and a real trade-off, record it as an ADR following the domain-modeling skill. Slice it if more than 8 steps; no two slices own the same file. In forNext give a JSON array of slices: [{"name","files":[],"kind":"frontend|database|api|payments|arabic|automation|code"}] and the flags pageChanged, personalData, logins, roles.`, { label: 'planner', phase: 'Plan', model: planModel })
if (stop(plan)) return halt('plan', plan)

phase('Check')
const lens = 'Lenses: refute, already done, evidence. Also: does any step send, delete, move money, save on a live system or ship? Is the hard part named and decided? Does it match his words? Does it use a word differently from GLOSSARY.md, or contradict a decision in docs/adr/?'
let check = await run('adversarial-reviewer', `Try to refute the plan at ${plan.path}. ${lens} Return FAIL when evidence is missing.`, { label: 'check', phase: 'Check' })
if (check.verdict === 'FAIL') {
  plan = await run('product-planner', `Revise ${plan.path} to answer every finding. Append a dated "Revised" section; do not overwrite. Do not rerun gstack skills. Return the same forNext shape.\nFindings:\n${check.summary}`, { label: 'planner: revise', phase: 'Plan', model: planModel })
  if (stop(plan)) return halt('plan revise', plan)
  check = await run('adversarial-reviewer', `Re-check only these findings against ${plan.path}:\n${check.summary}`, { label: 'check: again', phase: 'Check' })
}
return {
  verdict: check.verdict === 'PASS' ? 'NEEDS-AMR' : check.verdict,  // a passed plan still needs his yes
  planPath: plan.path, planSummary: plan.summary, buildInput: plan.forNext, check: check.summary, agentsUsed: used,
}

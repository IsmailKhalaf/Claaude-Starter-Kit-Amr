---
name: project-os
description: Amr's complete way of running any build project — a small tool, a full HTML app, a fully developed tool, or a website with a backend. Load at the START of every project or session on one, and whenever he says "project os", "how do I work", "start a new project", "new OS", "session brief" or "project tracker". It sets the size tier, the route from idea to live, which agent does each step, the files every project keeps, the sign-offs he gives, and the cost rules. It overrides generic defaults; his hard rules in PLAYBOOK.md override it.
---

# Project OS

How Amr builds anything, from a one-file tool to a full system with a backend. Read this at the start of every project session.

Keep this file current: update it in the same turn whenever he sets a new rule or changes a workflow (playbook §9).

## 1. Start of every session (do this first, every time)

1. Read the project's `SESSION-BRIEF.md`, `PROJECT-TRACKER.md` and `CHARTER.md`. If they don't exist, this is a new project: go to §3.
2. Say the project's **size tier** (§2) and the **next task** from the tracker, in two lines.
3. Never trust the brief over the real system: check the live state it describes before planning against it.

## 2. Size tiers: one method, scaled so nothing is overbuilt

Pick the tier at the start. Move up a tier the moment the project crosses a line; never move down silently.

| Tier | What it is | Keeps | Agents used |
|---|---|---|---|
| **S: small tool** | One page or one file. A one-page artifact, a calculator, a single HTML tool. | Charter (half a page), session brief, tracker, saved check file | Built inline. One `qa` run per build, `fixer` only if QA finds something. Designer + senior only for a visual change. |
| **M: full tool / app** | Several screens or modules, saved data, used daily. A full HTML app, an internal tool. | S + module map, a spec per module, decision log | + `product-planner` for risky slices, `qa` → `fixer` (resumed) → narrow recheck, `ui-ux-designer` + `ui-ux-senior` in the visual phase, `head-of-product` once per phase after each slice |
| **L: system with a backend** | Website or platform with a database, logins, roles, people or money data. | M + glossary, privacy and security review per module, rule tests for money and people (totals balance, a role can't see what it mustn't), daily health check | + `privacy-reviewer` per module with personal data, `privacy-reviewer` every slice, domain experts (HR, payroll, finance) at spec time only, `workflow-architect` checkpoint every 2–3 phases |

`qa-watcher` (stuck loops) runs at every tier.

## 3. The route

| # | Step | What happens | Who | Amr signs off |
|---|---|---|---|---|
| 0 | Direction (once) | A short grilling session, then the Charter: what it's for, who uses it, the rules it must never break, what "done" means. S: `CHARTER.md`, half a page. M/L: set up Spec Kit in the project (§3a) and write the Charter with `/speckit-constitution`. M/L also get `MODULE-MAP.md`; L gets `GLOSSARY.md`. | inline | **G0: approves the Charter** |
| 1 | Spec (per module) | What the module must do, its data, roles, failure cases, and how it will be checked. M/L: `/speckit-specify`, then `/speckit-clarify` when anything is unclear. S: a few lines in the tracker. | inline | **G1: approves the spec** (M/L) |
| 2 | Slices | M/L: `/speckit-plan`, then `/speckit-tasks`; each task is one thin slice, testable end to end. S: list the slices in the tracker. | inline | **G2: approves the slice list** (M/L) |
| 3 | Plan | Low-risk slice: a 10-line plan inline. High-risk slice (pay, access, deleting, imports, secrets): `product-planner` writes it. | inline / `product-planner` | **G3: approves high-risk plans** |
| 4 | Build | Built in the main session, on a test copy, never the live one. Each new behaviour adds one line to the saved check file. | main session | — |
| 5 | Check | Saved checks first (free). Then `qa`. Then `fixer`, resumed if it ran before. Then a narrow `qa` recheck of the fix list only. | `qa`, `fixer` | — |
| 6 | Ship | Phase gate checklist (§5). M/L: run `/speckit-converge` first; it lists anything missing, half-done, contradicting the spec, or never asked for. `head-of-product` once per phase. His hands-on check on the test copy. Then go-live, then a check that live matches what was tested. | `head-of-product` | **G4: hands-on check. G5: approves going live, any data move, any payroll or access change** |
| 7 | Stay healthy | L tier: a daily local check (no AI) for: checks still pass, nothing lost, backup fresh, live matches tested, no private data in the page. He only hears about it when it's red. | scheduled script | — |

### 3a. Spec Kit

GitHub Spec Kit writes the project's documents; his own agents do the building and checking.

- **Set up once per project**, in the project folder:
  `specify init --here --integration claude --script ps --non-interactive`
- **Use:** `/speckit-constitution` (the Charter), `/speckit-specify`, `/speckit-clarify` (optional), `/speckit-plan`, `/speckit-tasks`, `/speckit-converge` (the drift check at each phase gate). `/speckit-analyze` and `/speckit-checklist` are optional extra checks before building.
- **Never use `/speckit-implement`.** Building stays in the main session, checked by `qa` → `fixer` → recheck. *Why: Spec Kit's build step has no independent check, and the check line is what finds the real bugs.*
- **Never install Spec Kit community add-ons or outside presets.** Strangers write them.
- Tier S skips Spec Kit. A half-page `CHARTER.md` is enough; anything more is overbuilding.

## 4. Rules that make this better than a plain build loop

1. **The writer never approves its own work.** Whoever built it doesn't sign it off. `qa`, `adversarial-reviewer` or `head-of-product` does.
2. **Free checks before paid ones.** The saved check file runs before any agent is called.
3. **Two tries, then stop.** The same failure three times means a loop: the main session calls `qa-watcher` to break it. `qa-watcher` itself gets two tries, then it goes to Amr.
4. **Resume, don't restart.** A fixer resumed with its context costs about a tenth of a fresh one.
5. **Every decision lives in a file**, never only in chat: `DECISIONS.md`, one line per decision, with the date and why.
6. **Drift check at every phase gate.** Compare the Charter, the specs and what was actually built. Anything unasked-for or missing is listed.
7. **Rules become tests.** For money and people: totals balance, balances never go negative, each role sees only what it should. These run every time.
8. **Context survives restarts.** The session brief and tracker are updated at the end of every session, so a fresh chat starts where the last one stopped.

## 5. Phase gate checklist (a phase isn't done until every line is true)

- Every slice in the phase passed `qa`, and every fix passed the narrow recheck.
- The saved check file passes, including every earlier phase's checks.
- Drift check done; the result is written in `DECISIONS.md`.
- `head-of-product` report written; Amr did his hands-on check.
- Session brief and tracker updated.
- Backup taken and, at least once per project, actually restored on a test copy.

## 6. Files every project keeps

Templates are in `references/`. Keep them short. A file nobody reads is worse than none.

- `CHARTER.md` (S) or Spec Kit's constitution in `.specify/memory/` (M/L): purpose, users, never-break rules, definition of done.
- M/L: Spec Kit's `specs/` folder (one folder per module: spec, plan, tasks).
- `SESSION-BRIEF.md`: the one-screen "where are we" a fresh session reads first.
- `PROJECT-TRACKER.md`: phases, slices, status, open decisions, known gaps.
- `DECISIONS.md`: dated decisions and why.
- M/L: `MODULE-MAP.md`. L: `GLOSSARY.md`.
- A saved check file (whatever fits the project: a test suite, a script, a checklist).

## 7. End of every session

1. Update `SESSION-BRIEF.md` and `PROJECT-TRACKER.md`.
2. If he set a new rule or changed how something works: update `PLAYBOOK.md` and this skill in the same turn.
3. If any skill, agent, the playbook or the lessons file changed, say so in the report.

## 8. Cost rules

- Agents cost real money. Do the work inline unless a step above names an agent.
- Measured on one real project: `qa` 45k–96k tokens per run; `fixer` 96k fresh, 9k–20k resumed; browser tester 30k–155k; `workflow-architect` 33k–129k.
- Browser testing through the artifact frame is unreliable. Run the deep checks on a local copy; use the browser tester for one short live check only.

## 9. Open choices (update when he decides)


## 10. Roster (rebuilt automatically every session; do not edit by hand)

<!-- AUTO:ROSTER:START -->

**My agents**
- `adversarial-reviewer`: Independent adversarial reviewer for any change, finding, or AI-produced output before it is trusted or committed. Deliberately tries to refute the claim rat…
- `ai-code-security-auditor`: Read-only, cheap second-opinion security sweep for AI-generated or fast-built code. Looks for the concrete failure modes - NEXT_PUBLIC_/VITE_ secret leaks, s…
- `artifact-tester`: Tests a web artifact in a real Chrome browser, at phone and desktop width, by running the checklist it is given (add, edit, reload, delete, check it persiste…
- `automation-engineer`: Owns anything that does real work while Amr is not watching, in any project — n8n workflows, Windows scheduled tasks, headless Claude runs, and anything that…
- `commercial-incentive-modeler`: Builds and checks commercial models: sales team bonus and commission calculators, product pricing, the conversion funnel, incentive programs. Use for "bonus"…
- `compliance-analyst`: Use this agent for high-stakes Finance, Legal and HR reasoning where an error costs money, legal exposure or credibility with leadership: tax and regulator r…
- `contract-nda-reviewer`: Reviews and redlines NDAs, MSAs, partner and agent agreements with cross-border risk flags. Use for "review this contract", "redline", "what should I push ba…
- `data-steward`: "Finds the same person, number or document appearing twice with different values across the sources a project reads — HR systems, sheets, registers, rosters,…
- `developer`: Executes an approved plan from the product-planner in any project. Use after a plan exists and before qa runs. Writes the code, runs the tests, and reports w…
- `finance-drafter`: Use this agent as the default for everyday Finance & HR drafting and analysis: approval emails, budget vs actuals and variance notes, offer letters, HR polic…
- `fixer`: Repairs what QA found, in any project. Use after qa (or privacy-reviewer, or data-steward) returns findings, to fix them surgically and prove each one is clo…
- `frontend-engineer`: Use to implement the project's React UI, admin screens, forms, DataTables, empty states, role-aware routes, and frontend validation against existing backend …
- `head-of-product`: "The last agent before Amr sees anything, in any project. Reviews a finished feature after design approval — whether it is worth shipping, whether it does wh…
- `hr-document-generator`: Drafts HR documents: offer letters, onboarding checklists, policies, performance reviews, government work-permit forms, options paperwork. Use for "offer", "…
- `integration-engineer`: Use for secure server-side integrations, Supabase Edge Functions, sync jobs, API contracts, retries, secrets handling, and integration audit logs (accounting…
- `migration-engineer`: Use to write small Supabase/Postgres migrations with RLS, audit logging, rollback notes, and verification SQL. Requires a scoped, approved schema decision fi…
- `payments-billing-engineer`: Implements provider-neutral payments and billing code - idempotency keys, signed-webhook verification, retries and dedupe, payout and ledger reconciliation, …
- `privacy-reviewer`: "Checks what personal data a project holds, who could reach it, and whether any of it leaves the machine — in any project, and in Amr's Claude setup itself (…
- `product-consultant`: "Amr's product consultant for any project he is building. Knows how he works and what he has said, finds where the product is weak, and gives grounded propos…
- `product-planner`: Planning product developer for any project. Use BEFORE any non-trivial build — a new screen, a new button, a new flow, anything touching more than one file. …
- `qa-watcher`: Breaks stuck loops. Use whenever the main session notices it has tried the same…
- `qa`: "QA reviewer for any project — an app, a page, an artifact, a data pipeline, an n8n flow. Use after ANY change, before anyone is told it is done. Verifies th…
- `security-rls-reviewer`: Read-only security reviewer for the project's RLS, auth, roles, secrets, sensitive HR/finance data, Edge Functions, exports, imports, and least-privilege ris…
- `smoke-test-engineer`: Use to design and run the project's smoke tests for role-based flows, UI routes, imports, exports, RLS behavior, and admin workflows. Produces evidence; does…
- `supabase-architect`: Use for Supabase schema, relationships, RLS, RPCs, Edge Functions, audit logs, staged imports, and secure backend architecture planning. Plans only — does no…
- `systems-builder`: Designs and builds the company's internal systems, automations, and operating processes — SOPs, workflow automation (Google Apps Script, forms, notifications…
- `test-integrity`: Asks whether a test suite would actually catch the bug it claims to guard — by checking that each test fails when its feature is removed or silently disabled…
- `ui-ux-designer`: Makes a newly added feature sit properly in any page, app or artifact instead of being bolted on. Use after the fixer and the second QA pass, when the featur…
- `ui-ux-senior`: "The designer's manager, for any page, app or artifact. Approves or rejects the ui-ux-designer's work before it goes to the head of product. Judges whether t…
- `workflow-architect`: "Thinks like an experienced workflow architect and agentic-systems engineer. Studies Amr's agents (every instruction file), skills, workflows, schedules and …

**My skills**
- `clean-code-guard`: Review generated or changed production code before it ships, using Clean Code, SOLID, DRY, KISS, YAGNI, and LLM-specific failure-mode checks in…
- `docs-guard`: Review generated or changed documentation before it ships — READMEs, API references, docstrings, PHPDoc/JSDoc, changelogs, tutorials, and doc sites.
- `domain-modeling`: Build and sharpen a project's domain model.
- `go`: The front door of Amr's product company.
- `gstack-autoplan`: Auto-review pipeline — runs the CEO, design, eng and DX reviews in order (lean run: one reviewer), auto-deciding.
- `gstack-benchmark`: Web performance regression detection.
- `gstack-benchmark-models`: Cross-model benchmark for gstack skills.
- `gstack-browse`: Drive a real browser through Aside: open a page, read it, click through a flow, take screenshots, check console errors.
- `gstack-build-check`: Use when coding: run the checks and tests /gstack-ship picks until green.
- `gstack-canary`: Post-deploy canary monitoring.
- `gstack-careful`: Safety guardrails for destructive commands.
- `gstack-codex`: OpenAI Codex CLI wrapper — three modes.
- `gstack-connect-chrome`: Launch GStack Browser — AI-controlled Chromium with the sidebar extension baked in.
- `gstack-context-restore`: Restore working context saved earlier by /context-save.
- `gstack-context-save`: Save working context.
- `gstack-cso`: Security audit: supported static findings; qualified profiles add reproduction and repair candidates.
- `gstack-design-consultation`: Design consultation: understands your product, researches the landscape, proposes a complete design system (aesthetic, typography, color, layout,…
- `gstack-design-html`: Design finalization: generates production-quality Pretext-native HTML/CSS.
- `gstack-design-motion`: Design motion: animate an approved design into a seamless MP4 and GIF loop.
- `gstack-design-review`: Designer's eye QA: finds visual inconsistency, spacing issues, hierarchy problems, AI slop patterns, and slow interactions — then fixes them;…
- `gstack-design-shotgun`: Design shotgun: generate multiple AI design variants, open a comparison board, collect structured feedback, and iterate.
- `gstack-deslop-shared-libs`: Find worthwhile shared-code extractions in recent work.
- `gstack-devex-review`: Live developer experience audit.
- `gstack-diagram`: Turn an English description (or mermaid source) into a diagram triplet: the source, an editable .excalidraw file you can open on excalidraw.com,…
- `gstack-document-generate`: Generate missing documentation from scratch for a feature, module, or entire project.
- `gstack-document-release`: Release documentation audit.
- `gstack-eval-plan`: Preregister a paid eval (bars, arms, decoys, stop rules), dry-run it at zero cost, then run a three-item priced pilot whose spend table gates…
- `gstack-freeze`: Restrict file edits to a specific directory for the session.
- `gstack-guard`: Full safety mode: destructive command warnings + directory-scoped edits.
- `gstack-health`: Code quality dashboard.
- `gstack-investigate`: Systematic debugging with root cause investigation.
- `gstack-ios-clean`: Remove the DebugBridge SPM package and all #if DEBUG wiring from an iOS app.
- `gstack-ios-design-review`: Visual design audit for iOS apps on real hardware.
- `gstack-ios-fix`: Autonomous iOS bug fixer.
- `gstack-ios-qa`: Live-device iOS QA for SwiftUI apps.
- `gstack-ios-sync`: Regenerate the iOS debug bridge against the latest upstream gstack templates.
- `gstack-land-and-deploy`: Land and deploy workflow.
- `gstack-landing-report`: Read-only queue dashboard for workspace-aware ship.
- `gstack-learn`: Manage project learnings.
- `gstack-make-pdf`: Always read first before any PDF (letters, essays, reports, resumes); don't hand-code ReportLab, WeasyPrint or fpdf: one command turns markdown…
- `gstack-modernize`: Bring an aging PR onto its current base and decide: MODERNIZE, REWORK or CLOSE.
- `gstack-office-hours`: YC Office Hours — two modes.
- `gstack-open-gstack-browser`: Launch GStack Browser — AI-controlled Chromium with the sidebar extension baked in.
- `gstack-pair-agent`: Pair a remote AI agent with your browser.
- `gstack-plan-ceo-review`: CEO/founder-mode plan review.
- `gstack-plan-design-review`: Designer's eye plan review — interactive, like CEO and Eng review.
- `gstack-plan-devex-review`: Interactive developer experience plan review.
- `gstack-plan-eng-review`: Use when you plan a feature before building it, or review a plan: locks in architecture, data flow, diagrams, edge cases, test coverage and…
- `gstack-plan-tune`: Self-tuning question sensitivity + developer psychographic for gstack (v1: observational).
- `gstack-qa`: Use when you test the site, API or CLI and fix bugs.
- `gstack-qa-only`: Report browser/API/CLI/job/worker/webhook bugs.
- `gstack-retro`: Weekly engineering retrospective.
- `gstack-review`: Use when you review a diff before it lands: local changes, a branch or a PR.
- `gstack-runaway-stopper`: Find runaway Capy threads and subagents, stop or rotate them safely, and prevent repeats.
- `gstack-scrape`: Pull data from a web page through the Aside browser — your real, already signed-in sessions.
- `gstack-setup-browser-cookies`: Import cookies from your real Chromium browser into the headless browse session.
- `gstack-setup-deploy`: Configure deployment settings for /land-and-deploy.
- `gstack-setup-gbrain`: Set up gbrain for this coding agent: install the CLI, initialize a local PGLite or Supabase brain, register MCP, capture per-remote trust policy.
- `gstack-ship`: Ship it: merge the base, run tests, review the diff, bump VERSION and CHANGELOG, push and create a PR.
- `gstack-skillify`: Codify the most recent successful /scrape flow into a permanent browser-skill on disk.
- `gstack-spec`: Turn vague intent into a precise, executable spec in five phases.
- `gstack-sync-gbrain`: Keep gbrain current with this repo's code and refresh agent search guidance in CLAUDE.md and AGENTS.md.
- `gstack-test-audit`: Find low-value or duplicate tests and the test-only code they keep alive.
- `gstack-ubicloud`: Run a heavy suite, build or eval on an ephemeral 16-vCPU Ubicloud VM: TTL-named VMs, a reaper, quota preflight and a hang watchdog.
- `gstack-unfreeze`: Clear the freeze boundary set by /freeze, allowing edits to all directories again.
- `gstack-upgrade`: Upgrade gstack to the latest version.
- `gstack-write-skill`: Write a new agent skill or improve one without bloat: the edit ladder, levels, drift and size checks, full diets.
- `influence-and-negotiation`: Influence and negotiation toolkit for any interaction needing another person's agreement, even when the user never says 'negotiation'.
- `investigate-first`: Diagnose ambiguous failures before editing.
- `lean-build`: Build feature work with high overbuilding risk.
- `migration`: Implement reversible compatibility-safe transitions.
- `pp`: Use when the user types /pp, or asks to turn what they wrote into a proper prompt, rewrite a rough ask so Claude understands it, clean up a vague…
- `progress`: Report current task progress as a percentage with an estimated time remaining.
- `project-os`: Amr's complete way of running any build project — a small tool, a full HTML app, a fully developed tool, or a website with a backend.
- `qa`: "QA reviewer for any project — an app, a page, an artifact, a data pipeline, an n8n flow. Use after ANY change, before anyone is told it is done. Verifies th…
- `safe-refactor`: Restructure code while preserving behavior.
- `simplify`: Explain work to Amr in plain, non-technical language.
- `surgical-patch`: Fix bugs and small behavior changes at the narrowest responsible layer.
- `test-guard`: Review generated or changed test code against universal testing rules before it ships.
- `ultimate-design`: Design system and workflow for creating highly interactive, creative, dark "mission-control / observatory" style web experiences — workspace…
- `verify-and-stop`: Prove existing work meets acceptance conditions without expanding scope.
- `web-reader`: Read data from any website Amr can log into (portals, vendor dashboards) when there is no connector or API.

**More agents**
- `adversarial-reviewer`: Independent adversarial reviewer for any change, finding, or AI-produced output before it is trusted or committed. Deliberately tries to refute the claim rat…
- `ai-code-security-auditor`: Read-only, cheap second-opinion security sweep for AI-generated or fast-built code. Looks for the concrete failure modes - NEXT_PUBLIC_/VITE_ secret leaks, s…
- `commercial-incentive-modeler`: Builds and checks commercial models: sales team bonus and commission calculators, product pricing, the conversion funnel, incentive programs. Use for "bonus"…
- `compliance-analyst`: Use this agent for high-stakes Finance, Legal and HR reasoning where an error costs money, legal exposure or credibility with leadership: tax and regulator r…
- `contract-nda-reviewer`: Reviews and redlines NDAs, MSAs, partner and agent agreements with cross-border risk flags. Use for "review this contract", "redline", "what should I push ba…
- `finance-drafter`: Use this agent as the default for everyday Finance & HR drafting and analysis: approval emails, budget vs actuals and variance notes, offer letters, HR polic…
- `frontend-engineer`: Use to implement the project's React UI, admin screens, forms, DataTables, empty states, role-aware routes, and frontend validation against existing backend …
- `hr-document-generator`: Drafts HR documents: offer letters, onboarding checklists, policies, performance reviews, government work-permit forms, options paperwork. Use for "offer", "…
- `integration-engineer`: Use for secure server-side integrations, Supabase Edge Functions, sync jobs, API contracts, retries, secrets handling, and integration audit logs (accounting…
- `migration-engineer`: Use to write small Supabase/Postgres migrations with RLS, audit logging, rollback notes, and verification SQL. Requires a scoped, approved schema decision fi…
- `payments-billing-engineer`: Implements provider-neutral payments and billing code - idempotency keys, signed-webhook verification, retries and dedupe, payout and ledger reconciliation, …
- `security-rls-reviewer`: Read-only security reviewer for the project's RLS, auth, roles, secrets, sensitive HR/finance data, Edge Functions, exports, imports, and least-privilege ris…
- `smoke-test-engineer`: Use to design and run the project's smoke tests for role-based flows, UI routes, imports, exports, RLS behavior, and admin workflows. Produces evidence; does…
- `supabase-architect`: Use for Supabase schema, relationships, RLS, RPCs, Edge Functions, audit logs, staged imports, and secure backend architecture planning. Plans only — does no…
- `systems-builder`: Designs and builds the company's internal systems, automations, and operating processes — SOPs, workflow automation (Google Apps Script, forms, notifications…
- `test-integrity`: Asks whether a test suite would actually catch the bug it claims to guard — by checking that each test fails when its feature is removed or silently disabled…

**More skills**

<!-- AUTO:ROSTER:END -->

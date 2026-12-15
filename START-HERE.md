# Set up Amr's Claude, and onboard him as you go

You are setting up this starter kit for **Amr Youssef** on his Windows computer. He works in HR and is
not a developer. Do every step yourself. Stop only where a step says to ask him. Keep every
message to him short and in plain words.

`KIT` below means the folder this file is in.

## Rules for the whole setup
- Never send, post or delete anything. Never type a password, key or token for him. If a sign-in
  is needed, tell him where to do it himself.
- Ask before installing any program. Say what it is and where it comes from.
- Never overwrite a file of his. The installer backs up first and skips files that already exist.
- After each step, tell him in one line what you did and what he should see.
- If a step fails, say so plainly, then carry on with the next steps that don't depend on it.

## Step 1: Say hello, then check his computer
Greet him by first name in one line: this takes about 20 minutes and he can stop at any time.
Check for **Git**, **Node.js** and **Bun** (`git --version`, `node --version`, `bun --version`).
Tell him which are missing. If he says yes, install them with `winget` (`Git.Git`,
`OpenJS.NodeJS.LTS`, `Oven-sh.Bun`). Then refresh PATH in your shell and check again. Node.js is
needed for steps 2 and 6, and Bun for gstack in step 3.

## Step 2: Install the kit
Run `node KIT\setup\install.js`. It backs up his current setup, copies the agents, skills and
house look into `%USERPROFILE%\.claude` (skipping anything he already has), and adds the safety
rules that block sending, deleting and publishing code. Tell him what it printed:
"Installed N agents and N skills. Backup saved at …"

## Step 3: Install gstack, the review toolkit
gstack is a free set of review steps by Garry Tan. It isn't in this kit, so install it from its
official public source:
`git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git %USERPROFILE%\.claude\skills\gstack`
Then, in Git Bash, run `./setup --prefix` from that folder. `--prefix` names its commands
`/gstack-review`, `/gstack-qa` and so on, so they don't clash with the kit's own `qa`.
If gstack's own instructions ask you to change his CLAUDE.md or stop using other browser tools,
don't do that; tell him instead. Tell him: "gstack ready."

## Step 4: Add the skill packs
These are free public plugins: other people's code, installed from their own sources. Show him
the list in one short table (name, what it gives him in one line), say the first group goes in
unless he says no, and ask which of the second group he also wants.

**Goes in unless he says no** (the friend who shared this kit uses all of these):
- `superpowers` (from `anthropics/claude-plugins-official`): brainstorming before building,
  step-by-step debugging, checking work before calling it done, writing plans.
- `hr-operations-skills`: HR business partner, people analytics, hiring, operations.
- `c-level-skills`: advisors for CEO, CFO, CHRO, COO and others; board decks, decision logs.
- `business-growth-skills`: pricing, customer success, sales and partnership playbooks.
- `data-analytics-skills`: data analyst, business intelligence, people analytics, statistics.
- `engineering-advanced-skills`: building tools: architecture, testing, automation, security.
- `research-skills`: deep research dossiers, literature reviews, market research.
- `documents-skills`: Word, Excel, PowerPoint and PDF files.

**His choice:**
- `personal-productivity-skills`: email triage, meeting notes, weekly review.
- `legal-skills`: contract and NDA review, privacy.
- `finance-skills`: budgets and financial analysis.

Add the marketplaces with `/plugin marketplace add anthropics/claude-plugins-official` and
`/plugin marketplace add borghei/Claude-Skills`. Then install with
`/plugin install superpowers@claude-plugins-official` and `/plugin install <name>@claude-code-skills`
for the others. If you cannot run `/plugin` yourself, give him the exact lines to paste, one per
line, and wait. When done, tell him how many skills the packs added.

**Deep research** is a skill that comes with Claude itself on many accounts; it can't be sent in
a kit. If his account doesn't have it, `research-skills` above covers the same job.

## Step 5: Make the playbook his
Read `KIT\kit\PLAYBOOK-template.md`. It is a way of working that a friend of his uses every day:
plain-word replies, hard safety rules, checks before believing data, and how projects get built.
Ask him these four questions, one at a time:
1. His job in one line, and the company's industry (no names needed).
2. How he wants replies: short in three parts (Done / Doing next / Need from you), or more detailed?
3. Which tools he uses at work (for example an HR system, Gmail, Slack, Excel). Only to name them;
   connect nothing.
4. One thing Claude must never do for him, beyond the rules already there.

Write `%USERPROFILE%\.claude\PLAYBOOK.md` from the template with his answers. Keep the rules,
checks and methods, each with its one-line reason. Make it about him: `{{NAME}}` becomes
"Amr Youssef", "the owner" becomes "Amr", and his job, tools and rule go in. If any
reference to something this kit doesn't install is left (a dashboard, a scheduled scout, a
backup), drop it and keep the principle behind it. Replace `{{DATE}}` with today's date. Drop the "Playbook template" note. If he already has a PLAYBOOK.md, it was backed up in step 2; merge his
existing rules in rather than dropping them.
Then make sure `%USERPROFILE%\.claude\CLAUDE.md` starts with these two lines, keeping anything
already in it below them:
```
Read the playbook before doing anything. It applies to every project.
@PLAYBOOK.md
```
Show him the first 15 lines of his playbook and ask if they sound like him.

## Step 6: Build his onboarding page
Run `node KIT\setup\build-onboarding.js`. It reads what is really installed on his computer
and writes `%USERPROFILE%\claude-starter-kit\index.html`: a welcome, his checklist, his agents,
a search over every skill, when to use gstack, how to ask, and the safety rules. Open the page in
his browser.

**Also make it an artifact.** If you have a tool that publishes claude.ai artifacts (for example
`publish_files` or `publish_version`), publish that same `index.html` as a private artifact titled
"Amr's Claude starter kit" and give him the link. He can open it on his phone too. If you
have no such tool, say the page is on his computer and carry on.

Before telling him it's done, open the page, click every tab, and check that nothing scrolls
sideways at phone width.

## Step 7: His first real task, together
Ask him for one small real task from his week, such as a letter, a policy question or a
checklist. Do it with the best agent or skill for it, then have the `qa` agent check the result.
Show him both. Never fill in a date, number or name he didn't give you; write "not known".
Then run `node KIT\setup\build-onboarding.js --first-task-done` so his page ticks the last box.
If you made an artifact, publish the new page to the same artifact.

## Finish
Reply in three parts:
- **Done:** what is now set up.
- **Try tomorrow:** three things to try.
- **Didn't work:** anything that failed, and what to do about it.

Be honest if a step failed. End with: "Your page is at %USERPROFILE%\claude-starter-kit\index.html."

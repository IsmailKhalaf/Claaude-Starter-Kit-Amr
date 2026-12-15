#!/usr/bin/env node
// Builds the onboarding page from what is really installed in %USERPROFILE%\.claude.
//   node build-onboarding.js                    build or rebuild the page
//   node build-onboarding.js --first-task-done  also tick "First task done"
// Writes %USERPROFILE%\claude-starter-kit\index.html. Reads names and one-line descriptions only.
const fs = require('fs'), path = require('path'), os = require('os');
const CL = process.env.CLAUDE_HOME_FOR_TEST || path.join(os.homedir(), '.claude');
const OUTD = process.env.KIT_PAGE_DIR_FOR_TEST || path.join(os.homedir(), 'claude-starter-kit');
const kit = JSON.parse(fs.readFileSync(path.join(__dirname, 'kit.json'), 'utf8'));
fs.mkdirSync(OUTD, { recursive: true });
const stateF = path.join(OUTD, 'state.json');
let state = {}; try { state = JSON.parse(fs.readFileSync(stateF, 'utf8')); } catch {}
if (process.argv.includes('--first-task-done')) state.firstTaskDone = new Date().toLocaleDateString('en-CA');
fs.writeFileSync(stateF, JSON.stringify(state, null, 1));

// one-line description from a file's front matter (handles "description: >" blocks)
const desc = t => { const fm = (t.match(/^---\r?\n([\s\S]*?)\r?\n---/) || [])[1] || '';
  const m = fm.match(/^description:\s*(.*)$/m); if (!m) return '';
  let d = m[1].trim();
  if (/^[>|]-?$/.test(d)) { const rest = fm.slice(fm.indexOf(m[0]) + m[0].length).split(/\r?\n/); d = '';
    for (const l of rest.slice(1)) { if (/^\S/.test(l)) break; d += ' ' + l.trim(); } }
  d = d.replace(/^["']|["']$/g, '').replace(/\s+/g, ' ').trim();
  const first = d.split(/(?<=[.!?])\s/)[0]; return (first.length > 170 ? first.slice(0, 167) + '…' : first); };
const read = p => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };

const agents = [], skills = [];
try { for (const f of fs.readdirSync(path.join(CL, 'agents'))) if (f.endsWith('.md') && f !== 'README.md')
  agents.push({ n: f.replace(/\.md$/, ''), d: desc(read(path.join(CL, 'agents', f))) }); } catch {}
try { for (const s of fs.readdirSync(path.join(CL, 'skills'))) { const t = read(path.join(CL, 'skills', s, 'SKILL.md'));
  if (t) skills.push({ n: s, d: desc(t) }); } } catch {}
const has = n => agents.some(a => a.n === n);
const gstack = fs.existsSync(path.join(CL, 'skills', 'gstack', 'bin')) || skills.some(s => s.n.startsWith('gstack-'));
const playbook = /\S/.test(read(path.join(CL, 'PLAYBOOK.md'))) && read(path.join(CL, 'PLAYBOOK.md')).includes(kit.first);

const tries = {
  'hr-document-generator': 'Draft a probation review for a sales rep: 3 strengths and 2 goals.',
  'contract-nda-reviewer': 'Review this NDA and tell me what to push back on.',
  'finance-drafter': 'Draft an approval email for a training budget.',
  'qa': 'Have qa check this letter against the contract dates.',
  'privacy-reviewer': 'Check this spreadsheet before I share it: what personal data is in it?',
  'data-steward': 'Compare these two employee lists and show me where they disagree.',
  'workflow-architect': 'Look at how I handle new joiners and suggest a better flow.',
  'product-planner': 'Plan a simple leave tracker before we build anything.',
  'automation-engineer': 'What would it take to send me a reminder 30 days before each contract ends?',
};
const featured = Object.keys(tries).filter(has).slice(0, 6).map(n => ({ n, d: (agents.find(a => a.n === n) || {}).d, s: tries[n] }));

const data = { name: kit.name, first: kit.first, built: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
  counts: { agents: agents.length, skills: skills.length }, steps: [true, gstack, playbook, !!state.firstTaskDone],
  featured, all: [...agents.map(a => ({ ...a, k: 'agent' })), ...skills.map(s => ({ ...s, k: 'skill' }))].sort((a, b) => a.n.localeCompare(b.n)), gstack };
const tpl = fs.readFileSync(path.join(__dirname, 'onboarding-template.html'), 'utf8');
const json = JSON.stringify(data).replace(/</g, '\\u003c');
fs.writeFileSync(path.join(OUTD, 'index.html'), tpl.replace('/*DATA*/null', json).replace(/{{FIRST}}/g, kit.first.replace(/[<>&"']/g, '')));
console.log(`Page built: ${path.join(OUTD, 'index.html')} (${agents.length} agents, ${skills.length} skills, steps ${data.steps.filter(Boolean).length} of 4)`);

#!/usr/bin/env node
// Installs the starter kit into %USERPROFILE%\.claude.
// Backs up first, never overwrites or deletes: a file or skill folder that already exists is kept and reported.
//   node install.js            install
//   node install.js --dry-run  show what would happen, change nothing
const fs = require('fs'), path = require('path'), os = require('os');
const DRY = process.argv.includes('--dry-run');
const KIT = path.resolve(__dirname, '..'), SRC = path.join(KIT, 'kit');
const CL = process.env.CLAUDE_HOME_FOR_TEST || path.join(os.homedir(), '.claude');
const today = new Date().toLocaleDateString('en-CA');
const out = { dryRun: DRY, backup: null, agents: 0, skills: 0, workflows: 0, design: 0, skipped: [], safetyRulesAdded: 0 };

const copyTree = (s, d) => { if (DRY) return; fs.mkdirSync(path.dirname(d), { recursive: true });
  if (fs.statSync(s).isDirectory()) fs.cpSync(s, d, { recursive: true, errorOnExist: false, force: false }); else fs.copyFileSync(s, d, fs.constants.COPYFILE_EXCL); };

// 1. back up what this install touches
if (fs.existsSync(CL)) {
  let b = path.join(path.dirname(CL), `.claude-backup-${today}`), n = 2;
  while (fs.existsSync(b)) b = path.join(path.dirname(CL), `.claude-backup-${today}-${n++}`);
  for (const x of ['agents', 'skills', 'workflows', 'design', 'settings.json', 'CLAUDE.md', 'PLAYBOOK.md']) {
    const s = path.join(CL, x); if (fs.existsSync(s) && !DRY) { fs.mkdirSync(b, { recursive: true }); fs.cpSync(s, path.join(b, x), { recursive: true }); }
  }
  out.backup = b;
}

// 2. copy agents, skills, workflows and the house look, keeping anything already there
const install = (folder, key) => { const s = path.join(SRC, folder); if (!fs.existsSync(s)) return;
  for (const e of fs.readdirSync(s)) { const d = path.join(CL, folder, e);
    if (fs.existsSync(d)) { out.skipped.push(`${folder}/${e}`); continue; }
    copyTree(path.join(s, e), d); out[key]++; } };
install('agents', 'agents'); install('skills', 'skills'); install('workflows', 'workflows'); install('design', 'design');

// 3. add the safety rules to settings.json (merge, never replace)
const sp = path.join(CL, 'settings.json');
let settings = {};
if (fs.existsSync(sp)) { try { settings = JSON.parse(fs.readFileSync(sp, 'utf8').replace(/^﻿/, '')); }
  catch { console.log(JSON.stringify({ ...out, error: 'settings.json could not be read; safety rules NOT added. Fix it by hand.' }, null, 1)); process.exit(1); } }
const deny = JSON.parse(fs.readFileSync(path.join(__dirname, 'deny.json'), 'utf8'));
settings.permissions = settings.permissions || {}; const have = new Set(settings.permissions.deny || []);
for (const r of deny) if (!have.has(r)) { have.add(r); out.safetyRulesAdded++; }
settings.permissions.deny = [...have];
if (!DRY) { fs.mkdirSync(CL, { recursive: true }); fs.writeFileSync(sp, JSON.stringify(settings, null, 2)); }

console.log(JSON.stringify(out, null, 1));
console.log(`\n${DRY ? 'Would install' : 'Installed'} ${out.agents} agents and ${out.skills} skills. ${out.skipped.length} already there and kept. ${out.safetyRulesAdded} safety rules added.` +
  (out.backup ? ` Backup ${DRY ? 'would be saved' : 'saved'} at ${out.backup}` : ''));

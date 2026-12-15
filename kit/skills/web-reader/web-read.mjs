#!/usr/bin/env node
// web-read: read any website he can log into, with a lock that stops it changing anything.
// The lock itself is in guard.mjs, inside the browser's network layer.
//
//   login <url>      opens a visible window; he signs in himself and closes it when done
//   read <url>       prints the visible text of one page
//   links <url>      prints the links on one page that are on the read list
//   job <file.json>  runs a list of reading steps (see the "job" case)
//   stop             wipes the login and everything the browser stored
import { appendFileSync, existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { openGuarded, openForLogin, onReadList, SESSION } from "./guard.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const LOG = join(HERE, "log.txt");

function log(cmd, verdict, detail = "") {
  // Commands, hosts and counts only. Never page content, never a full address.
  try { appendFileSync(LOG, `${new Date().toISOString()}\t${cmd}\t${verdict}\t${detail}\n`); } catch {}
}

function host(u) { try { return new URL(u).host; } catch { return "?"; } }

function report(stats) {
  const n = stats.blockedWrites + stats.blockedPages + stats.blockedOther + stats.blockedSockets;
  const hosts = [...stats.blockedHosts];
  return `LOCK: blocked ${stats.blockedWrites} write request(s), ${stats.blockedPages} page load(s) off the read list, ${stats.blockedOther} action address(es), ${stats.blockedSockets} live connection(s). Total ${n}.` +
    (hosts.length ? `\nLOCK: requests to ${hosts.length} unlisted host(s) dropped: ${hosts.slice(0, 15).join(", ")}` : "");
}

// Saves go to one folder only, as .json. A save anywhere else could land in a startup
// folder or a settings file and be run later.
const OUTPUT_DIR = join(homedir(), "web-reader-output");
function safeSavePath(name) {
  const base = String(name).replace(/\\/g, "/").split("/").pop();
  if (!/^[\w.-]{1,80}\.json$/.test(base) || base.startsWith(".")) return null;
  mkdirSync(OUTPUT_DIR, { recursive: true });
  const real = realpathSync(OUTPUT_DIR);
  if (real.toLowerCase() !== resolve(OUTPUT_DIR).toLowerCase()) return null; // the folder is a link elsewhere
  return join(real, base);
}

// Errors can carry text from the page. Only a fixed description reaches the screen.
function plainError(e) {
  const m = String(e?.message ?? "");
  if (m.startsWith("REFUSED:")) return "a page was not on the read list";
  if (/timeout/i.test(m)) return "a page took too long";
  if (/net::|could not open/i.test(m)) return "a page could not be opened";
  if (/evaluate/i.test(m)) return "a reading step failed on the page";
  return "an unexpected error";
}

async function main() {
  const [cmd, arg] = process.argv.slice(2);
  switch (cmd) {
    case "login": {
      if (!onReadList(arg ?? "")) { log(cmd, "REFUSED"); console.log("REFUSED: add the site's sign-in page to sites.json first"); process.exit(3); }
      log(cmd, "ok", host(arg));
      console.log("A browser window is open. Sign in yourself, then close the window.");
      await openForLogin(arg);
      console.log("Window closed. Sign-in saved for this session until `stop`.");
      break;
    }
    case "read":
    case "links": {
      const web = await openGuarded();
      try {
        const r = await web.visit(arg ?? "");
        log(cmd, "ok", `${host(arg)} ${r.status}`);
        console.log(`URL ${r.url} (${r.status})`);
        if (cmd === "read") console.log(await web.text());
        else {
          const links = await web.read(() => [...document.querySelectorAll("a[href]")].map(a => [a.innerText.trim().slice(0, 80), a.href]));
          for (const [t, h] of links) if (onReadList(h)) console.log(`${t} -> ${h}`);
        }
        console.log(report(web.stats));
      } finally { await web.close(); }
      break;
    }
    case "job": {
      // A job is a JSON list of steps, never code. Node only follows the steps; the only
      // code in a job is the "read" text, and that runs inside the locked page, never here.
      //   {"visit": url}                                open one page on the read list
      //   {"scroll": true}                              scroll to the end of every list
      //   {"wait": ms}                                  pause, up to 15 seconds
      //   {"read": "() => ...", "as": "name"}          run a reading function in the page
      //   {"each": "name", "read": "...", "as": "name2", "limit": N}
      //                                                 open every address listed under
      //                                                 "name" and read each one
      //   {"save": "name.json"}                        write the results to ~/web-reader-output
      const file = resolve(arg ?? "");
      if (!existsSync(file)) { console.log("REFUSED: no such job file"); process.exit(3); }
      let steps;
      try { steps = JSON.parse(readFileSync(file, "utf8")); } catch { console.log("REFUSED: a job must be a JSON list of steps"); process.exit(3); }
      if (!Array.isArray(steps)) { console.log("REFUSED: a job must be a JSON list of steps"); process.exit(3); }
      const results = Object.create(null);
      const badName = n => typeof n !== "string" || !/^[A-Za-z][\w-]{0,40}$/.test(n) || n === "constructor";
      if (steps.some(s => s && (("as" in s && badName(s.as)) || ("each" in s && badName(s.each))))) {
        console.log("REFUSED: result names must be plain words"); process.exit(3);
      }
      const failures = [];
      let savePath = null;
      const web = await openGuarded();
      const readIn = src => web.read(`(${String(src)})()`);
      try {
        for (const s of steps) {
          if (typeof s.visit === "string") await web.visit(s.visit);
          else if (s.scroll) await web.scrollToEnd();
          else if (s.wait !== undefined) await web.wait(s.wait);
          else if (typeof s.each === "string" && typeof s.read === "string" && typeof s.as === "string") {
            const list = results[s.each];
            if (!Array.isArray(list)) throw new Error(`"${s.each}" is not a list of addresses`);
            results[s.as] = [];
            for (const u of list.slice(0, Number(s.limit) || list.length)) {
              try {
                await web.visit(String(u));
                if (s.scrollEach) await web.scrollToEnd();
                results[s.as].push({ url: String(u), data: await readIn(s.read) });
              } catch (e) { failures.push(plainError(e)); results[s.as].push({ url: String(u), error: plainError(e) }); }
            }
          }
          else if (typeof s.read === "string" && typeof s.as === "string") results[s.as] = await readIn(s.read);
          else if (typeof s.save === "string") {
            savePath = safeSavePath(s.save);
            if (!savePath) { console.log(`REFUSED: save takes a plain file name ending in .json; it goes to ${OUTPUT_DIR}`); process.exit(3); }
          }
          else throw new Error(`unknown step: ${JSON.stringify(s).slice(0, 80)}`);
        }
        log(cmd, "ok", `steps ${steps.length} failures ${failures.length} stats ${JSON.stringify(web.stats)}`);
        if (savePath) {
          mkdirSync(dirname(savePath), { recursive: true });
          // Never overwrite: an existing name (or a link planted under it) is refused.
          if (realpathSync(dirname(savePath)).toLowerCase() !== dirname(savePath).toLowerCase()) throw new Error("output folder changed");
          try { writeFileSync(savePath, JSON.stringify(results, null, 2), { flag: "wx" }); }
          catch (e) { if (e.code === "EEXIST") { console.log(`REFUSED: ${savePath} already exists; pick a new name`); process.exit(3); } throw e; }
          console.log(`SAVED ${savePath}`);
          for (const [k, v] of Object.entries(results)) console.log(`  ${k}: ${Array.isArray(v) ? v.length + " rows" : typeof v}`);
        } else console.log(JSON.stringify(results, null, 2));
        if (failures.length) console.log(`FAILED ON ${failures.length} PAGE(S). First: ${failures[0]}`);
        console.log(report(web.stats));
      } finally { await web.close(); }
      break;
    }
    case "stop": {
      log(cmd, "ok");
      // Every browser this tool opens closes when its command ends, so only files remain.
      for (let i = 0; i < 20 && existsSync(SESSION); i++) {
        try { rmSync(SESSION, { recursive: true, force: true }); }
        catch { await new Promise(r => setTimeout(r, 500)); }
      }
      if (existsSync(SESSION)) { console.log(`WARNING: the login folder could not be removed: ${SESSION}`); process.exit(5); }
      console.log("Login and browser history wiped.");
      break;
    }
    default:
      log(String(cmd), "REFUSED");
      console.log("Commands: login <url> | read <url> | links <url> | job <file.json> | stop. Nothing else exists: this tool cannot click, type or submit.");
      process.exit(cmd ? 3 : 0);
  }
}

main().catch(e => { log("error", "FAILED"); console.log(`FAILED: ${plainError(e)}`); process.exit(1); });

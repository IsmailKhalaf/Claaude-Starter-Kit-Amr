// guard.mjs: opens a browser that cannot change anything on a website.
//
// Two independent locks:
//
// A. In the browser's network layer (context.route):
//   1. Only GET and HEAD requests ever leave the browser. Every POST, PUT, PATCH and
//      DELETE is dropped before it is sent. Web apps save, send and delete through these.
//   2. A page load (or frame) is only allowed to addresses on the site's read list in
//      sites.json, with no action words anywhere in the address.
//   3. Every request is fetched here with redirects off. Each redirect hop is checked by the
//      same rule before it is requested, and only the final answer reaches the browser.
//   4. Same-site background requests are dropped if the address carries an action word.
//   5. Pages are stripped of prefetch/prerender instructions, and the browser is launched
//      with prefetch and prerender switched off: both load addresses behind the lock's back.
//   6. Live connections (WebSockets) are refused, service workers are blocked and any left
//      over from a sign-in are deleted, downloads are refused, dialogs are dismissed.
//
// B. Inside every page and frame, before the page's own scripts run: fetch, XHR, beacons,
//    WebSockets, form submits and pop-ups are disabled for anything but a plain read.
//    Lock A was once seen to miss a request sent while a page was being replaced.
//
// Blocked requests are counted, never logged with their address (it can hold names).
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(homedir(), "gstack", "package.json"));
const { chromium } = require("playwright");

// The login lives here between runs and is wiped by `stop`.
export const SESSION = join(tmpdir(), "web-reader-session");
const PROFILE = join(SESSION, "profile");

const LAUNCH_ARGS = [
  "--disable-features=Prerender2,SpeculationRules,SpeculationRulesPrefetchFuture,NoStatePrefetch,PrefetchPrivacyChanges,PreloadingHeuristics,NavigationPredictor",
  "--disable-background-networking",
  // Video-call connections (WebRTC) send data outside the network lock; allow none.
  "--force-webrtc-ip-handling-policy=disable_non_proxied_udp",
  "--webrtc-ip-handling-policy=disable_non_proxied_udp",
  // WebTransport runs over QUIC and the in-page lock does not reach Workers; no QUIC at all.
  "--disable-quic",
];

const LOOKALIKES = {
  "а": "a", "в": "b", "е": "e", "ё": "e", "к": "k", "м": "m", "н": "h", "о": "o", "р": "p",
  "с": "c", "т": "t", "у": "y", "х": "x", "і": "i", "ј": "j", "ѕ": "s", "ԁ": "d", "ӏ": "l",
  "ı": "i", "օ": "o", "α": "a", "β": "b", "ε": "e", "ι": "i", "κ": "k", "ν": "v", "ο": "o",
  "ρ": "p", "τ": "t", "υ": "u", "χ": "x",
};
export function fold(s) {
  return String(s ?? "")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[​-‏⁠﻿­︀-️]/g, "")
    .toLowerCase()
    .replace(/./gu, c => LOOKALIKES[c] ?? c);
}

function decodeFully(s) {
  let prev = s;
  for (let i = 0; i < 4; i++) {
    let next;
    try { next = decodeURIComponent(prev); } catch { break; }
    if (next === prev) break;
    prev = next;
  }
  return prev;
}

const ACTION_URL_RE = /(log-?out|sign-?out|delete|remove|cancel|unsubscribe|archive|disqualif|reject|approve|confirm|reveal|unlock|destroy|revoke|terminate|submit|send|transfer|purge|erase|hire|offer|move|accept|decline|save|close|reset|enable|disable|withdraw|assign|toggle|update|create|edit|invite|publish|activate|checkout)/;
const ACTION_PARAM_RE = /[?&;#/](_?action|act|do|op|cmd|command|method|_method|task)=/;

// True when anything after the host (path, query, fragment) carries an action word.
export function urlHasAction(raw) {
  let u;
  try { u = new URL(raw); } catch { return true; }
  const rest = fold(decodeFully(u.pathname + u.search + u.hash));
  return ACTION_URL_RE.test(rest) || ACTION_PARAM_RE.test(rest);
}

export function loadSites() {
  const p = join(HERE, "sites.json");
  return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : {};
}

// A page address is readable only if its site is listed, its path matches a read rule, and
// nothing in the address is an action word.
export function onReadList(raw, sites = loadSites(), { allowSignin = false } = {}) {
  let u;
  try { u = new URL(raw); } catch { return false; }
  if (u.protocol !== "https:" && !(u.protocol === "http:" && u.hostname === "127.0.0.1")) return false;
  const entry = sites[u.host];
  const rules = Array.isArray(entry) ? entry : entry?.pages;
  if (!rules) return false;
  const path = decodeFully(u.pathname);
  if (fold(path) !== path.toLowerCase()) return false; // look-alike letters in the path
  if (!rules.some(r => new RegExp(r).test(path))) return false;
  if (!allowSignin && urlHasAction(raw)) return false;
  return true;
}

// Hosts a page may pull anything from: the listed sites plus each site's own asset hosts
// (sites.json "hosts"). Everything else is dropped, so page content cannot be carried off
// to an outside address inside a GET.
export function allowedHosts(sites = loadSites()) {
  const set = new Set(Object.keys(sites));
  for (const v of Object.values(sites)) if (!Array.isArray(v)) for (const h of v.hosts ?? []) set.add(h);
  return set;
}

// Chrome's own "preload pages" setting, switched off in the profile before every launch.
// With it off, Chrome ignores prefetch and prerender instructions, which otherwise load
// addresses without passing through the network lock. (Launch flags were tried and do not
// work: Playwright passes its own --disable-features and Chrome keeps only one.)
function disablePreloading() {
  const dir = join(PROFILE, "Default");
  const file = join(dir, "Preferences");
  mkdirSync(dir, { recursive: true });
  let prefs = {};
  try { prefs = JSON.parse(readFileSync(file, "utf8")); } catch {}
  prefs.net = { ...(prefs.net ?? {}), network_prediction_options: 2 };
  prefs.preloading = { ...(prefs.preloading ?? {}), enabled: false };
  prefs.webrtc = { ...(prefs.webrtc ?? {}), ip_handling_policy: "disable_non_proxied_udp", multiple_routes_enabled: false, nonproxied_udp_enabled: false };
  writeFileSync(file, JSON.stringify(prefs));
}

// Leftover service workers keep running scripts for a site even when a run blocks new ones.
function removeServiceWorkers() {
  for (const p of [join(PROFILE, "Default", "Service Worker"), join(PROFILE, "Service Worker")]) {
    try { rmSync(p, { recursive: true, force: true }); } catch {}
  }
}

const SPECULATION_TAG_RE = /<script\b[^>]*type\s*=\s*["']?speculationrules["']?[^>]*>[\s\S]*?<\/script\s*>/gi;
const PRELOAD_LINK_RE = /<link\b[^>]*rel\s*=\s*["']?[^"'>]*\b(prerender|prefetch|preload|modulepreload|dns-prefetch|preconnect)\b[^>]*>/gi;

export async function openGuarded({ headless = true } = {}) {
  mkdirSync(SESSION, { recursive: true });
  removeServiceWorkers();
  disablePreloading();
  const sites = loadSites();
  let pendingRedirect = null;
  const hosts = allowedHosts(sites);
  // blockedHosts holds host names only, never full addresses.
  const stats = { blockedWrites: 0, blockedPages: 0, blockedOther: 0, blockedSockets: 0, blockedHosts: new Set() };

  const context = await chromium.launchPersistentContext(PROFILE, {
    headless,
    channel: "chromium",
    args: LAUNCH_ARGS,
    serviceWorkers: "block",
    acceptDownloads: false,
    viewport: { width: 1366, height: 900 },
  });

  await context.routeWebSocket(/.*/, ws => { stats.blockedSockets++; ws.close(); });
  const page = context.pages()[0] ?? await context.newPage();

  await context.addInitScript(({ actionSrc, paramSrc, hosts }) => {
    const ACTION = new RegExp(actionSrc), PARAM = new RegExp(paramSrc);
    const bad = (method, url) => {
      if (!/^(GET|HEAD)$/i.test(method || "GET")) return true;
      try {
        const u = new URL(url, location.href);
        if (!hosts.includes(u.host)) return true;
        let rest = u.pathname + u.search + u.hash;
        try { rest = decodeURIComponent(rest); } catch {}
        rest = rest.normalize("NFKD").toLowerCase();
        return ACTION.test(rest) || PARAM.test(rest);
      } catch { return true; }
    };
    const lock = (obj, key, val) => { try { Object.defineProperty(obj, key, { value: val, writable: false, configurable: false }); } catch {} };
    const realFetch = window.fetch;
    lock(window, "fetch", function (input, init) {
      const method = (init && init.method) || (input && input.method) || "GET";
      const url = typeof input === "string" ? input : (input && input.url) || String(input);
      if (bad(method, url)) return Promise.reject(new TypeError("blocked by web-reader"));
      return realFetch.apply(this, arguments);
    });
    // The verdict is kept where the page cannot reach it.
    const verdict = new WeakMap();
    const XO = XMLHttpRequest.prototype.open, XS = XMLHttpRequest.prototype.send;
    lock(XMLHttpRequest.prototype, "open", function (m, u) { verdict.set(this, bad(m, u)); return XO.apply(this, arguments); });
    lock(XMLHttpRequest.prototype, "send", function () { if (verdict.get(this) !== false) throw new DOMException("blocked by web-reader"); return XS.apply(this, arguments); });
    if (navigator.sendBeacon) lock(Navigator.prototype, "sendBeacon", () => false);
    lock(window, "WebSocket", function () { throw new DOMException("blocked by web-reader"); });
    for (const k of ["RTCPeerConnection", "webkitRTCPeerConnection", "RTCDataChannel", "RTCRtpSender", "WebTransport"]) {
      if (k in window) lock(window, k, function () { throw new DOMException("blocked by web-reader"); });
    }
    lock(window, "open", () => null);
    lock(HTMLFormElement.prototype, "submit", function () {});
    lock(HTMLFormElement.prototype, "requestSubmit", function () {});
    window.addEventListener("submit", e => e.preventDefault(), true);
  }, { actionSrc: ACTION_URL_RE.source, paramSrc: ACTION_PARAM_RE.source, hosts: [...allowedHosts(sites)] });

  await context.route("**/*", async route => {
    const req = route.request();
    const method = req.method();
    if (method !== "GET" && method !== "HEAD") { stats.blockedWrites++; return route.abort("blockedbyclient"); }

    const isPage = req.isNavigationRequest() || req.resourceType() === "document";
    // One rule for the first address and every redirect hop after it.
    // Background requests with action words are dropped on every host, not just the site's.
    const allowed = url => {
      if (isPage) return onReadList(url, sites);
      let h;
      try { h = new URL(url).host; } catch { return false; }
      if (!hosts.has(h)) { stats.blockedHosts.add(h); return false; }
      return !urlHasAction(url);
    };
    const block = () => { if (isPage) stats.blockedPages++; else stats.blockedOther++; return route.abort("blockedbyclient"); };

    let url = req.url();
    if (!allowed(url)) return block();
    let resp;
    for (let hop = 0; ; hop++) {
      try { resp = await route.fetch({ url, maxRedirects: 0 }); } catch { return route.abort("failed"); }
      const status = resp.status();
      const loc = resp.headers()["location"];
      if (status < 300 || status >= 400 || !loc) break; // includes 304 Not Modified
      if (hop >= 5) return block();
      url = new URL(loc, url).href;
      if (!allowed(url)) return block();
    }

    // A page that redirected to a checked address: drop this load and let visit() open the
    // final address itself, so the page's address and links are right.
    if (isPage && url !== req.url() && req.frame() === page.mainFrame()) {
      pendingRedirect = url;
      return route.abort("aborted");
    }

    if (!isPage) return route.fulfill({ response: resp });
    // Strip anything that tells the browser to load other addresses early.
    const headers = { ...resp.headers() };
    delete headers["speculation-rules"];
    delete headers["content-length"];
    delete headers["content-encoding"];
    if (headers["link"] && /prerender|prefetch|preload|preconnect/i.test(headers["link"])) delete headers["link"];
    const type = headers["content-type"] ?? "";
    if (!/html/i.test(type)) return route.fulfill({ status: resp.status(), headers, body: await resp.body() });
    const body = (await resp.text()).replace(SPECULATION_TAG_RE, "").replace(PRELOAD_LINK_RE, "");
    return route.fulfill({ status: resp.status(), headers, body });
  });

  context.on("page", p => p.on("dialog", d => d.dismiss().catch(() => {})));
  page.on("dialog", d => d.dismiss().catch(() => {}));

  // Read-only helpers. Nothing here clicks, types or submits.
  return {
    stats,
    async visit(url) {
      if (!onReadList(url, sites)) throw new Error("REFUSED: that address is not on this site's read list (sites.json)");
      let r;
      for (let tries = 0; ; tries++) {
        pendingRedirect = null;
        try { r = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 }); break; }
        catch (e) {
          if (pendingRedirect && tries < 5) { url = pendingRedirect; continue; }
          // A blocked load leaves an error page still settling; let it, then try once more.
          if (/interrupted by another navigation/i.test(e.message) && tries < 1) { await page.waitForLoadState("load", { timeout: 5000 }).catch(() => {}); continue; }
          throw new Error(`could not open the page: ${e.message.split("\n")[0]}`);
        }
      }
      await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
      return { status: r?.status() ?? 0, url: page.url() };
    },
    url: () => page.url(),
    wait: ms => page.waitForTimeout(Math.min(Number(ms) || 0, 15000)),
    text: (sel = "body") => page.locator(sel).first().innerText({ timeout: 10000 }),
    // Runs a reading function in the page. Anything it tries to send is still blocked above.
    read: (fn, arg) => page.evaluate(fn, arg),
    async scrollToEnd(maxRounds = 40) {
      let last = -1;
      for (let i = 0; i < maxRounds; i++) {
        const h = await page.evaluate(() => { const els = [document.scrollingElement, ...document.querySelectorAll("*")].filter(e => e && e.scrollHeight > e.clientHeight + 20); els.forEach(e => e.scrollTop = e.scrollHeight); return els.reduce((a, e) => a + e.scrollHeight, 0); });
        if (h === last) break;
        last = h;
        await page.waitForTimeout(800);
      }
    },
    close: () => context.close(),
  };
}

// The sign-in window. The person drives it and the tool does nothing inside it, so the
// write lock is off here: signing in is itself a send. Service workers stay blocked so
// nothing from this window keeps running into later, locked runs.
export async function openForLogin(startUrl) {
  mkdirSync(SESSION, { recursive: true });
  disablePreloading();
  const context = await chromium.launchPersistentContext(PROFILE, {
    headless: false, channel: "chromium", args: LAUNCH_ARGS, serviceWorkers: "block",
    acceptDownloads: false, viewport: null,
  });
  const page = context.pages()[0] ?? await context.newPage();
  await page.goto(startUrl).catch(() => {});
  await new Promise(res => context.on("close", res));
  removeServiceWorkers();
}

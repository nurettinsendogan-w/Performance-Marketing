"use strict";

/* =====================================================================
   Performance Ads dashboard (formerly LinkedIn Ads Pulse) — Workiom Türkiye ad account
   Lists and field ids come from live schema discovery (LinkedIn Ads app
   d68fd389-a278-4864-823d-0cce7d894b9f, 6 Dec 2026).
   ===================================================================== */
const APP_ID = "d68fd389-a278-4864-823d-0cce7d894b9f";
const LISTS = {
  results: "b093f78e-b6d3-4414-b163-61ad60831669",
  notes: "c1dca2a3-a8f1-4bce-913c-a126aeda9955",
  campaigns: "9d7778a1-b671-465f-ae80-8ab781bae9f1",
  adSets: "a918b3d1-f80e-4d8a-b760-813809a2ae3e",
  ads: "02976c24-a6aa-4444-9a8a-c08fc044a9fd",
  imports: "ee08fcc4-db50-41d3-b474-50df0f1c0cdd",
  forms: "4f7c8153-2cee-4d70-b91e-11d9361ba9a1",
  tasks: "b04f97b1-d4c1-404c-9801-9c23e6c2f4b6",
  changes: "c0ae20c4-fc4d-4c30-82d1-fde84b18cf62",
  admins: "4f80f1ef-3d3b-4baf-90f3-0acd32c32a89",   // Performance Admins (Name, User, Status = Active | Revoked)
};
const F = {
  // Performance Results
  reportingDate: [6021504, "Reporting Date"], campaign: [6021505, "Campaign"], adSet: [6021506, "Ad Set"], ad: [6021507, "Ad"],
  impressions: [6021509, "Impressions"], clicks: [6021510, "Clicks"], spend: [6021512, "Spend"], leads: [6021518, "Leads"],
  conversions: [6021516, "Conversions"], postClick: [6447671, "Post-Click Conversions"], videoViews: [6021520, "Video Views"],
  vcr: [6021521, "Video Completion Rate"], videoDone: [6447686, "Video Completions"], engagements: [6021522, "Engagements"],
  formOpens: [6021529, "Lead Form Opens"], lpClicks: [6447661, "Clicks to Landing Page"], pageClicks: [6447662, "Clicks to LinkedIn Page"],
  follows: [6021526, "Follows"], level: [6022499, "Level"], resultId: [6022501, "Result ID"],
  // Campaign Notes
  noteTitle: [6021556, "Note Title"], noteDate: [6021560, "Note Date"], observation: [6021561, "Observation"],
  actionTaken: [6021562, "Action Taken"], nextTest: [6021563, "Next Test"],
  // Campaigns
  cName: [6021433, "Campaign Name"], cConvLoc: [6021445, "Conversion Location"], cLang: [6021447, "Language"],
  cId: [6021650, "Campaign ID"], cStatus: [6021437, "Status"], cObjective: [6021436, "Objective"],
  // Ad Sets
  asName: [6021449, "Ad Set Name"], asStatus: [6021451, "Status"], asDaily: [6028053, "Daily Budget"], asAN: [6028059, "LinkedIn Audience Network"],
  // Ads
  adName: [6021457, "Ad Name"], adHeadline: [6021463, "Headline"], adStatus: [6021469, "Creative Status"], adDest: [6021468, "Destination Type"],
  adFormat: [6021461, "Ad Format"], adUrl: [6021467, "Landing Page URL"],
  // Performance Imports
  impDate: [6021500, "Import Date"],
  // Lead Gen Forms
  fName: [6021487, "Form Name"], fCampaign: [6021488, "Campaign"], fAd: [6021489, "Ad"], fHeadline: [6021491, "Headline"],
  fOffer: [6021492, "Offer Text"], fPrivacy: [6021493, "Privacy Policy Link"], fThanks: [6021494, "Thank You Message"],
  fQuestions: [6021495, "Form Questions"], fId: [6021654, "Form ID"],
  // Tasks
  tName: [6021564, "Task Name"], tStatus: [6021565, "Status"], tAssignee: [6021570, "Assignee"], tDue: [6021571, "Due Date"],
  tPriority: [6021572, "Priority"], tType: [6021573, "Task Type"], tNotes: [6021574, "Notes"], tAd: [6021567, "Ad"],
  tCreated: [6021645, "Creation Date"], tCreator: [6021644, "Creator"], tWatchers: [6021643, "İzleyiciler"],
  adLinkedInId: [6021652, "Ad ID"],
  // Performance Admins
  aName: [6490210, "Name"], aUser: [6490244, "User"], aStatus: [6490264, "Status"],
  // ChangeLog
  clDetected: [6028022, "Detected At"], clModified: [6028023, "LinkedIn Modified At"], clLevel: [6028024, "Entity Level"],
  clEntity: [6028026, "Entity Name"], clField: [6028028, "Field"], clType: [6028029, "Change Type"], clOld: [6028030, "Old Value"],
  clNew: [6028031, "New Value"], clBy: [6028032, "Changed By"],
};
const NOTE_PREFIX = "Daily analysis";
// Partner Day was an event campaign, not lead generation: hidden unless the viewer opts in.
const PARTNER_IDS = new Set(["775910313", "778475483", "775773953"]);
const TASK_STATUSES = ["To Do", "In Progress", "Waiting Approval", "Done", "Cancelled"];
const TASK_STATUS_TR = { "To Do": "To do", "In Progress": "In progress", "Waiting Approval": "Waiting approval", "Done": "Done", "Cancelled": "Cancelled" };
const PRIO_ORDER = { Urgent: 0, High: 1, Medium: 2, Low: 3 };
const PRIO_TR = { Urgent: "Urgent", High: "High", Medium: "Medium", Low: "Low" };
const PRIO_C = { Urgent: "var(--bad)", High: "#e0754f", Medium: "var(--warn)", Low: "var(--muted-bar)" };
const TYPE_TR = { Setup: "Setup", "Creative Update": "Creative", Reporting: "Reporting", Optimization: "Optimization", Approval: "Approval", "CSV Import": "CSV", "Follow-up": "Follow-up" };
const LEVEL_TR = { Campaign: "Campaign", "Ad Set": "Ad set", Ad: "Ad", "Lead Form": "Lead form" };

/* Hand-checked page audit (Claude, 3–4 Dec 2026). Keyed by normalised host+path. */
const AUDIT = {
  "workiom.com/tr/gads/workiom-ai": {
    lang: "TR", form: "Bottom of page only",
    items: [
      ["bad", "The form is only at the bottom of the page. The first screen has no form and no CTA that scrolls to it."],
      ["bad", "The '14-day free trial' promise contradicts the sales-call form on the page."],
      ["bad", "Menu links point to '#' and go nowhere when clicked."],
      ["warn", "Phone is required. The need options are only CRM / Task / Other."],
      ["warn", "The form has no KVKK privacy notice."],
      ["fix", "Move the form to the first screen, pick one offer, make phone optional, add the KVKK notice."],
    ],
  },
  "workiom.com/lp/ai": {
    lang: "TR", form: "None",
    items: [
      ["bad", "No form on the page. The only CTA, 'Hemen başla', goes to app.workiom.com signup."],
      ["warn", "If lead-focused ads send traffic here, the page has no measurable lead point (inference)."],
      ["fix", "Add a form or send lead ads to a page with a form. Set up the signup event as a LinkedIn conversion."],
    ],
  },
  "workiom.com": {
    lang: "EN", form: "None",
    items: [
      ["warn", "Generic English homepage. No ad-specific message and no form (inference)."],
      ["fix", "Build an English landing page with a form for EN ads."],
    ],
  },
};
AUDIT["workiom.com/en"] = AUDIT["workiom.com"];

/* ---------- Auth and API (platform patterns) ---------- */
function getCookie(name) {
  for (const part of document.cookie.split("; ")) {
    const i = part.indexOf("=");
    if (i > -1 && part.slice(0, i) === name)
      return decodeURIComponent(part.slice(i + 1));
  }
  return null;
}

function workiomHeaders() {
  const token = getCookie("Abp.AuthToken");
  const tenantId = getCookie("Abp.TenantId");
  if (!token || !tenantId) return null;   // caller renders the logged-out state
  return {
    "Content-Type": "application/json",
    "Accept": "text/plain",
    "X-Requested-With": "XMLHttpRequest",
    "Authorization": "Bearer " + token,
    "Abp.TenantId": tenantId,
    "X-Workiom-Tenant-ID": tenantId,
    "Client-Type": "Web"
  };
}

let redirectingToLogin = false;

function redirectToLogin() {
  if (redirectingToLogin) return;        // a page firing several requests at
  redirectingToLogin = true;             // once must not redirect several times

  showBanner("Your session expired — taking you to sign in…");
  const returnUrl = encodeURIComponent(location.pathname + location.search);
  setTimeout(() => location.replace("/account/login?returnUrl=" + returnUrl), 1200);
}

let apiBasePromise = null;

function apiBase() {
  if (apiBasePromise) return apiBasePromise;

  // A workspace on *.workiom.com is identified by its subdomain; one on its
  // own domain, by the origin. The backend prefers tenancyName when both are
  // sent, so send exactly one.
  const host = location.hostname.toLowerCase();
  const body = host.endsWith(".workiom.com")
    ? { tenancyName: host.split(".")[0] }
    : { customDomain: location.origin };

  apiBasePromise = fetch("https://api.workiom.com/api/services/app/Account/IsTenantAvailable", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  })
    .then(r => r.json())
    .then(j => {
      // apiUrl is set only for a workspace on its own shard; serverRootAddress
      // names the host serving everyone else. Both come from Workiom, so
      // neither is a guess.
      const base = j?.result?.apiUrl || j?.result?.serverRootAddress;
      if (!base) throw new Error("Workiom did not report an API host for this workspace.");
      return base;
    })
    .catch(err => {
      apiBasePromise = null;   // a cached rejection would make any Retry fail instantly
      throw err;
    });

  return apiBasePromise;
}

class SessionExpired extends Error {}

async function api(path, payload, method = "POST") {
  const headers = workiomHeaders();
  if (!headers) { redirectToLogin(); throw new SessionExpired(); }
  const base = await apiBase();
  const res = await fetch(base.replace(/\/$/, "") + path, { method, headers, body: JSON.stringify(payload) });
  const json = await res.json().catch(() => null);

  if (res.status === 401 || json?.unAuthorizedRequest) {
    redirectToLogin();                     // session expired — see the auth rules
    throw new SessionExpired();
  }

  if (!res.ok || !json || json.success === false) {
    throw new Error(json?.error?.message || ("Request failed (" + res.status + ")"));
  }
  return json.result;
}

async function fetchAll(listId, page = 500, concurrency = 4) {
  const first = await api("/api/services/app/Data/All", { listId, maxResultCount: page, skipCount: 0 });
  const out = [...(first?.items || [])];
  const total = typeof first?.totalCount === "number" ? first.totalCount : out.length;
  const skips = [];
  for (let s = out.length; s < total && out.length; s += page) skips.push(s);
  for (let i = 0; i < skips.length; i += concurrency) {
    const chunk = await Promise.all(skips.slice(i, i + concurrency).map(skip =>
      api("/api/services/app/Data/All", { listId, maxResultCount: page, skipCount: skip }).then(r => r?.items || [])));
    for (const items of chunk) out.push(...items);
  }
  return out;
}

/* ---------- Value helpers (read by field id, fall back to field name) ---------- */
const val = (r, f) => { if (!r) return undefined; const v = r[String(f[0])]; return v !== undefined ? v : r[f[1]]; };
const lab = v => (v && typeof v === "object" && !Array.isArray(v)) ? (v.label ?? v.name ?? null) : v;
const num = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const txt = v => Array.isArray(v) ? v.join("\n") : v == null ? "" : String(v);
const links = v => (Array.isArray(v) ? v : v ? [v] : []).map(x => typeof x === "object" ? { id: x._id || x.id, label: x.label ?? x.name ?? "" } : { id: x, label: "" });
const userName = v => { const u = Array.isArray(v) ? v[0] : v; return u ? (u.fullname || u.fullName || u.name || u.emailAddress || u.label || "") : ""; };
const ymdTR = d => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
function dayOf(r) {
  const m = String(val(r, F.resultId) || "").match(/(\d{4}-\d{2}-\d{2})$/);
  if (m) return m[1];
  const v = val(r, F.reportingDate);
  return v ? ymdTR(new Date(v)) : null;
}
const addDays = (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const todayTR = () => ymdTR(new Date());
const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

/* ---------- Formatting ---------- */
const nf0 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
const nf2 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const fInt = v => v == null ? "—" : nf0.format(v);
const fTRY = v => v == null || !Number.isFinite(v) ? "—" : nf0.format(v) + " TRY";
const fPct = v => v == null || !Number.isFinite(v) ? "—" : nf2.format(v) + "%";
const fDelta = v => (v > 0 ? "+" : v < 0 ? "−" : "") + nf0.format(Math.abs(v * 100)) + "%";
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MON_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const fDay = d => { const [y, m, dd] = d.split("-").map(Number); return `${dd} ${MON[m - 1]}`; };
const fDayLong = d => { const [y, m, dd] = d.split("-").map(Number); return `${DOW[new Date(Date.UTC(y, m - 1, dd)).getUTCDay()]}, ${dd} ${MON[m - 1]} ${y}`; };
const fDateTime = v => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" }).format(new Date(v)) + " Istanbul";
const shortNum = v => v >= 1e6 ? nf1.format(v / 1e6) + "M" : v >= 1e4 ? nf0.format(v / 1e3) + "K" : nf2.format(v);

/* ---------- DOM helpers ---------- */
const $ = s => document.querySelector(s);
function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else if (k === "style") e.style.cssText = v; else e.setAttribute(k, v);
  }
  for (const k of kids) if (k != null && k !== "") e.append(k);
  return e;
}
const SVG = "http://www.w3.org/2000/svg";
function sv(tag, attrs = {}) { const e = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; }
function svText(x, y, text, attrs = {}) { const t = sv("text", { x, y, ...attrs }); t.textContent = text; return t; }
function showBanner(text, retry) {
  const b = $("#banner"); b.replaceChildren(el("span", { text }));
  if (retry) b.append(el("button", { type: "button", text: "Try again" }));
  b.hidden = false;
  b.querySelector("button")?.addEventListener("click", () => { b.hidden = true; load(); });
}
const onActivate = (node, fn) => {
  node.addEventListener("click", fn);
  node.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(e); } });
};
const empty = text => el("p", { class: "empty", text });

/* ---------- Metrics ---------- */
const M = {
  spend: { label: "Spend", f: fTRY, dir: "neutral", add: true },
  imp: { label: "Impressions", f: fInt, dir: "up", add: true },
  clk: { label: "Clicks", f: fInt, dir: "up", add: true },
  ctr: { label: "CTR", f: fPct, dir: "up" },
  cpc: { label: "Cost per click", short: "CPC", f: fTRY, dir: "down" },
  cpm: { label: "CPM", f: fTRY, dir: "down" },
  eng: { label: "Engagements", f: fInt, dir: "up", add: true },
  engRate: { label: "Engagement rate", f: fPct, dir: "up" },
  lpc: { label: "Site clicks", f: fInt, dir: "up", add: true },
  cpsc: { label: "Cost per site click", short: "Cost / site click", f: fTRY, dir: "down" },
  conv: { label: "Web conversions", f: fInt, dir: "up", add: true },
  siteConv: { label: "Site conversion rate", f: fPct, dir: "up" },
  lfo: { label: "Form opens", f: fInt, dir: "up", add: true },
  leads: { label: "Leads", f: fInt, dir: "up", add: true },
  formRate: { label: "Form completion", f: fPct, dir: "up" },
  cpl: { label: "Cost per lead", f: fTRY, dir: "down" },
  res: { label: "Results (leads + conversions)", short: "Results", f: fInt, dir: "up", add: true },
  cpr: { label: "Cost per result", f: fTRY, dir: "down" },
  pgc: { label: "LinkedIn page clicks", short: "Page clicks", f: fInt, dir: "up", add: true },
  fol: { label: "Follows", f: fInt, dir: "up", add: true },
  vcr: { label: "Video completion", f: fPct, dir: "up" },
};
const TABLE_METRICS = ["spend", "imp", "clk", "ctr", "cpc", "lpc", "cpsc", "conv", "lfo", "leads", "formRate", "cpr"];
const MIN_IMP = 100;   // rates of groups below this are too noisy to rank

function blank() { return { imp: 0, clk: 0, spend: 0, eng: 0, lpc: 0, pgc: 0, fol: 0, lfo: 0, leads: 0, conv: 0, pcc: 0, vv: 0, vdone: 0 }; }
function derive(m) {
  const res = m.leads + m.conv;
  const r = (a, b, k = 1) => b ? a / b * k : null;
  return { ...m, res, ctr: r(m.clk, m.imp, 100), cpc: r(m.spend, m.clk), cpm: r(m.spend, m.imp, 1000), engRate: r(m.eng, m.imp, 100),
    cpsc: r(m.spend, m.lpc), siteConv: r(m.conv, m.lpc, 100), formRate: r(m.leads, m.lfo, 100), cpl: r(m.spend, m.leads),
    cpr: r(m.spend, res), vcr: r(m.vdone, m.vv, 100) };
}
function sum(facts) {
  const m = blank();
  for (const f of facts) for (const k in m) m[k] += f.m[k];
  return derive(m);
}

/* ---------- State ---------- */
const FILTER_DEFAULT = { dest: "all", lang: "all", camp: "all", q: "", partner: false };
const state = {
  tab: "overview", days: 7, f: { ...FILTER_DEFAULT },
  trend: "lpc", bdDim: "adSet", bdMetric: "lpc", ex: { group: "ad", sort: "spend", dir: -1 }, gran: "month", perMetric: "lpc",
  taskScope: "open", clLevel: "all", fixScope: "flag", admins: [], adminsLoaded: false, me: null,
  results: [], notes: [], campaigns: [], adSets: [], ads: [], imports: [], forms: [], tasks: [], changes: [],
  facts: [], maxDay: null, minDay: null, loading: false, loaded: false,
  adById: new Map(), adSetById: new Map(), campById: new Map(),
};
const TABS = ["overview", "fix", "postclick", "forms", "creative", "periods", "actions", "changes"];
const TAB_TITLE = { overview: "Overview", fix: "Fix list", postclick: "Post-click", forms: "Lead forms", creative: "Creative & audience", periods: "Periods", actions: "Actions", changes: "Changes" };

function readUrl() {
  const p = new URLSearchParams(location.search);
  if (TABS.includes(p.get("tab"))) state.tab = p.get("tab");
  if (p.has("days")) { const d = Number(p.get("days")); if ([0, 7, 14, 30, 90].includes(d)) state.days = d; }
  const pick = (k, ok) => { const v = p.get(k); if (v != null && ok(v)) state.f[k] = v; };
  pick("dest", v => ["lead", "web", "other"].includes(v));
  pick("lang", v => ["EN", "TR"].includes(v));
  pick("camp", v => v.length < 64);
  pick("q", v => v.length < 120);
  if (p.get("partner") === "1") state.f.partner = true;
}
function writeUrl() {
  const p = new URLSearchParams();
  if (state.tab !== "overview") p.set("tab", state.tab);
  if (state.days !== 7) p.set("days", String(state.days));
  for (const [k, v] of Object.entries(state.f)) {
    if (k === "partner") { if (v) p.set("partner", "1"); continue; }
    if (v && v !== "all") p.set(k, v);
  }
  const q = p.toString();
  history.replaceState(null, "", location.pathname + (q ? "?" + q : ""));
}

/* ---------- Facts: one row per ad per day, with its dimensions resolved ---------- */
function langFrom(s) { const m = String(s || "").match(/(?:^|[_\s-])(en|tr)(?=$|[_\s-])/i); return m ? m[1].toUpperCase() : null; }
function campLang(c) { const v = String(val(c, F.cLang) || ""); const en = /en_/i.test(v), tr = /tr_/i.test(v); return en && !tr ? "EN" : tr && !en ? "TR" : null; }
function destFrom(label) { return !label ? null : label === "Website" ? "web" : label === "Lead Gen Form" ? "lead" : "other"; }
function normUrl(u) {
  const s = String(u || "").trim(); if (!s) return null;
  try {
    const full = /^https?:\/\//i.test(s) ? s : "https://" + s;
    const x = new URL(full);
    return (x.hostname.replace(/^www\./, "") + x.pathname.replace(/\/+$/, "")).toLowerCase();
  } catch { return null; }
}
function pageLang(key) {
  if (!key) return "?";
  if (AUDIT[key]) return AUDIT[key].lang;
  const path = key.slice(key.indexOf("/") >= 0 ? key.indexOf("/") : key.length);
  return /^\/tr(\/|$)/.test(path) ? "TR" : /^\/(en)(\/|$)/.test(path) || path === "" ? "EN" : "?";
}
function hasUtm(u) { return /[?&]utm_source=/i.test(String(u || "")); }

const DEST = { web: "Website", lead: "Lead form", other: "Other (LinkedIn page, etc.)" };
const DEST_SHORT = { web: "Website", lead: "Lead form", other: "Other" };
const DEST_C = { web: "var(--s1)", lead: "var(--s2)", other: "var(--s3)" };
const DEST_ORDER = ["web", "lead", "other"];
const LANG = { EN: "English (EN)", TR: "Turkish (TR)", "?": "Language unknown" };
const isVer = v => /^v\d+$/.test(v);

function buildFacts() {
  const facts = [];
  let maxDay = null, minDay = null;
  for (const r of state.results) {
    if (lab(val(r, F.level)) !== "Ad") continue;
    const day = dayOf(r); if (!day) continue;
    const ad = links(val(r, F.ad))[0], as = links(val(r, F.adSet))[0], cp = links(val(r, F.campaign))[0];
    const adM = ad ? state.adById.get(ad.id) : null, asM = as ? state.adSetById.get(as.id) : null, cM = cp ? state.campById.get(cp.id) : null;
    const adName = String(val(adM, F.adName) || ad?.label || "Unnamed ad");
    const asName = String(val(asM, F.asName) || as?.label || "—");
    const cName = String(val(cM, F.cName) || cp?.label || "—");
    const cLinkedIn = String(val(cM, F.cId) || "");
    const vm = adName.match(/(?:^|[_\s-])v(\d+)$/i);
    const url = String(val(adM, F.adUrl) || "");
    const page = normUrl(url);
    const m = blank();
    m.imp = num(val(r, F.impressions)); m.clk = num(val(r, F.clicks)); m.spend = num(val(r, F.spend));
    m.eng = num(val(r, F.engagements)); m.lpc = num(val(r, F.lpClicks)); m.pgc = num(val(r, F.pageClicks)); m.fol = num(val(r, F.follows));
    m.lfo = num(val(r, F.formOpens)); m.leads = num(val(r, F.leads)); m.conv = num(val(r, F.conversions)); m.pcc = num(val(r, F.postClick));
    m.vv = num(val(r, F.videoViews));
    const vdone = num(val(r, F.videoDone));
    m.vdone = vdone || m.vv * num(val(r, F.vcr)) / 100;
    if (!maxDay || day > maxDay) maxDay = day;
    if (!minDay || day < minDay) minDay = day;
    facts.push({
      day, month: day.slice(0, 7), m, adName, adSetName: asName, campName: cName,
      adId: ad?.id || adName, adSetId: as?.id || asName, campId: cp?.id || cName,
      partner: PARTNER_IDS.has(cLinkedIn) || /partner/i.test(cName),
      dest: destFrom(lab(val(adM, F.adDest))) || destFrom(lab(val(cM, F.cConvLoc))) || "other",
      lang: langFrom(asName) || langFrom(adName) || campLang(cM) || "?",
      ver: vm ? "v" + vm[1] : "-",
      format: lab(val(adM, F.adFormat)) || "Unknown",
      url, page: page || "(no page)", pageLang: pageLang(page), utm: hasUtm(url),
      an: val(asM, F.asAN),
      status: lab(val(adM, F.adStatus)) || "—",
      adSetStatus: lab(val(asM, F.asStatus)) || "—",
      text: [cName, asName, adName, String(val(adM, F.adHeadline) || ""), page || ""].join(" ").toLowerCase(),
    });
  }
  state.facts = facts; state.maxDay = maxDay || todayTR(); state.minDay = minDay || state.maxDay;
}

/* The window ends on the newest day that has data (the morning sync loads through today, partially). */
function windowOf(days) {
  const end = state.maxDay || todayTR();
  if (!days) return { start: state.minDay || end, end, pStart: null, pEnd: null, all: true };
  const start = addDays(end, -(days - 1));
  return { start, end, pStart: addDays(start, -days), pEnd: addDays(start, -1) };
}
function inScope(f, over = {}) {
  const s = { ...state.f, ...over };
  return (s.partner || !f.partner) && (s.dest === "all" || f.dest === s.dest) && (s.lang === "all" || f.lang === s.lang)
    && (s.camp === "all" || f.campId === s.camp) && (!s.q || f.text.includes(s.q.toLowerCase()));
}
const factsIn = (a, b, over) => a ? state.facts.filter(f => f.day >= a && f.day <= b && inScope(f, over)) : [];
const filtersOn = () => Object.entries(state.f).some(([k, v]) => v !== FILTER_DEFAULT[k]);
function daysOf(w) { const a = []; for (let d = w.start; d <= w.end; d = addDays(d, 1)) a.push(d); return a; }
function currentFacts() { const w = windowOf(state.days); return factsIn(w.start, w.end); }

/* ---------- Grouping ---------- */
const quarterOf = m => { const [y, mm] = m.split("-").map(Number); return `${y} Q${Math.ceil(mm / 3)}`; };
const monthName = m => { const [y, mm] = m.split("-").map(Number); return `${MON_LONG[mm - 1]} ${y}`; };
const GROUPS = {
  camp: { label: "Campaign", key: f => f.campId, name: f => f.campName, next: "adSet" },
  adSet: { label: "Ad set", key: f => f.adSetId, name: f => f.adSetName, sub: f => f.campName, next: "ad" },
  ad: { label: "Ad", key: f => f.adId, name: f => f.adName, sub: f => f.adSetName + " · " + f.campName, next: "day" },
  day: { label: "Day", key: f => f.day, name: f => fDayLong(f.day), next: "ad" },
  month: { label: "Month", key: f => f.month, name: f => monthName(f.month), next: "adSet" },
  dest: { label: "Destination", key: f => f.dest, name: f => DEST[f.dest], next: "ad" },
  lang: { label: "Ad language", key: f => f.lang, name: f => LANG[f.lang] || f.lang, next: "ad" },
  page: { label: "Landing page", key: f => f.page, name: f => f.page, sub: f => "Page language: " + f.pageLang, next: "ad" },
  format: { label: "Format", key: f => f.format, name: f => f.format, next: "ad" },
  ver: { label: "Version", key: f => f.ver, name: f => isVer(f.ver) ? f.ver : "No version tag", next: "ad" },
};
function group(facts, g) {
  const G = GROUPS[g], map = new Map();
  for (const f of facts) {
    const k = G.key(f);
    if (!map.has(k)) map.set(k, { key: k, name: G.name(f), sub: G.sub ? G.sub(f) : "", sample: f, facts: [] });
    map.get(k).facts.push(f);
  }
  return [...map.values()].map(r => ({ ...r, m: sum(r.facts) }));
}

/* ---------- Generic sortable table ---------- */
const STATUS_TR = {};
function statusPill(s) {
  const t = String(s || "—");
  return el("span", { class: "pill " + (/^(Active|Approved)$/.test(t) ? "on" : /Draft|Review|Pending/.test(t) ? "warn" : "off"), text: STATUS_TR[t] || t });
}
function tagsFor(f, keys) {
  const box = el("span", { class: "tags" });
  if (keys.includes("dest")) box.append(el("span", { class: "tag dest", style: `--c:${DEST_C[f.dest]}`, text: DEST_SHORT[f.dest] }));
  if (keys.includes("lang") && f.lang !== "?") box.append(el("span", { class: "tag", text: f.lang }));
  if (keys.includes("format") && f.format && f.format !== "Unknown") box.append(el("span", { class: "tag", text: f.format }));
  if (keys.includes("ver") && isVer(f.ver)) box.append(el("span", { class: "tag", text: f.ver }));
  return box;
}
function columnsFor(g, metrics = TABLE_METRICS) {
  const name = { key: "name", label: GROUPS[g].label, get: r => (g === "day" || g === "month") ? r.key : r.name.toLowerCase(), cell: r => {
    const box = el("div", {}, el("span", { class: "nm", text: r.name }));
    if (r.sub) box.append(el("span", { class: "sub2", text: r.sub }));
    if (g === "ad") box.append(tagsFor(r.sample, ["dest", "lang", "format", "ver"]));
    if (g === "adSet") box.append(tagsFor(r.sample, ["dest", "lang"]));
    return box;
  }, cls: "name" };
  const cols = [name];
  if (g === "ad") cols.push({ key: "status", label: "Status", get: r => r.sample.status, cell: r => statusPill(r.sample.status) });
  if (g === "adSet") cols.push({ key: "status", label: "Status", get: r => r.sample.adSetStatus, cell: r => statusPill(r.sample.adSetStatus) });
  for (const k of metrics) cols.push({ key: k, label: M[k].short || M[k].label, get: r => r.m[k], cell: r => M[k].f(r.m[k]) });
  return cols;
}
function sortRows(rows, cols, key, dir) {
  const c = cols.find(x => x.key === key) || cols[1];
  return [...rows].sort((a, b) => {
    const x = c.get(a), y = c.get(b);
    if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1;
    return (typeof x === "string" ? x.localeCompare(y, "tr") : x - y) * dir;
  });
}
function dataTable(host, { rows, cols, sort, onSort, onRow, total, decorate }) {
  const sorted = sortRows(rows, cols, sort.key, sort.dir);
  const t = el("table", { class: "tbl" });
  t.append(el("thead", {}, el("tr", {}, ...cols.map(c => {
    const th = el("th", { "aria-sort": c.key === sort.key ? (sort.dir < 0 ? "descending" : "ascending") : null });
    const b = el("button", { type: "button", text: c.label, title: "Sort by " + c.label });
    b.addEventListener("click", () => onSort(c.key === sort.key ? { key: c.key, dir: -sort.dir } : { key: c.key, dir: c.key === "name" ? 1 : -1 }));
    th.append(b); return th;
  }))));
  const tb = el("tbody");
  for (const r of sorted) {
    const tr = el("tr", { tabindex: "0", title: "Show what makes up these numbers" }, ...cols.map(c => {
      const v = c.cell(r); return v instanceof Node ? el("td", { class: c.cls || null }, v) : el("td", { class: c.cls || null, text: v });
    }));
    if (decorate) decorate(tr, r);
    onActivate(tr, () => onRow(r));
    tb.append(tr);
  }
  if (!sorted.length) tb.append(el("tr", {}, el("td", { colspan: String(cols.length), class: "empty", text: "No data for this selection." })));
  t.append(tb);
  if (total && sorted.length > 1) t.append(el("tfoot", {}, el("tr", {}, ...cols.map((c, i) => el("td", { text: i === 0 ? `Total · ${sorted.length} rows` : M[c.key] ? M[c.key].f(total[c.key]) : "" })))));
  host.replaceChildren(t);
  return sorted;
}

/* ---------- Drill-down dialog ---------- */
const drill = { stack: [] };
const DRILL_GROUPS = ["camp", "adSet", "ad", "page", "day"];
function openDrill(view) {
  drill.stack.push({ sort: { key: view.sortKey || "spend", dir: -1 }, ...view });
  renderDrill();
  const d = $("#drill"); if (!d.open) d.showModal();
}
function renderDrill() {
  const v = drill.stack[drill.stack.length - 1]; if (!v) return;
  $("#drill-title").textContent = v.title;
  $("#drill-sub").textContent = [v.sub, contextLine()].filter(Boolean).join(" · ");
  $("#drill-back").hidden = drill.stack.length < 2;
  const m = sum(v.facts);
  const k = ["spend", "imp", "clk", "ctr", "lpc", "cpsc", "conv", "lfo", "leads"];
  $("#drill-kpis").replaceChildren(...k.map(key => el("div", {}, el("span", { text: M[key].short || M[key].label }), el("b", { text: M[key].f(m[key]) }))));
  $("#drill-group").replaceChildren(...DRILL_GROUPS.map(g => {
    const b = el("button", { type: "button", role: "radio", "aria-checked": String(g === v.group), text: GROUPS[g].label });
    b.addEventListener("click", () => { v.group = g; renderDrill(); });
    return b;
  }));
  dataTable($("#drill-table"), {
    rows: group(v.facts, v.group), cols: columnsFor(v.group), sort: v.sort, total: m,
    onSort: s => { v.sort = s; renderDrill(); },
    onRow: r => openDrill({ title: r.name, sub: GROUPS[v.group].label + " · " + v.title, facts: r.facts, group: GROUPS[v.group].next === v.group ? "ad" : GROUPS[v.group].next }),
  });
}
$("#drill-back").addEventListener("click", () => { drill.stack.pop(); renderDrill(); });
$("#drill-close").addEventListener("click", () => $("#drill").close());
$("#drill").addEventListener("close", () => { drill.stack = []; });
$("#drill").addEventListener("click", e => { if (e.target === $("#drill")) $("#drill").close(); });

/* ---------- Tooltip ---------- */
const tip = $("#tip");
function showTip(ev, title, rows, hint) {
  tip.replaceChildren(el("div", { class: "d", text: title }), ...rows.map(([c, label, value]) => el("div", { class: "r" },
    el("span", {}, c ? el("i", { style: `--c:${c}` }) : null, label), el("b", { text: value }))));
  if (hint) tip.append(el("div", { class: "h", text: hint }));
  tip.hidden = false;
  const r = ev.target.getBoundingClientRect?.() || { left: 0, top: 0, width: 0 };
  const cx = ev.clientX || r.left + r.width / 2, cy = ev.clientY || r.top;
  const x = Math.min(cx + 14, window.innerWidth - tip.offsetWidth - 8), y = Math.max(8, cy - tip.offsetHeight - 12);
  tip.style.left = Math.max(8, x) + "px"; tip.style.top = y + "px";
}
const hideTip = () => { tip.hidden = true; };
function hover(node, title, rows, hint) {
  node.addEventListener("mousemove", ev => showTip(ev, title, rows, hint));
  node.addEventListener("mouseleave", hideTip);
  node.addEventListener("focus", ev => showTip(ev, title, rows));
  node.addEventListener("blur", hideTip);
}

/* ---------- Header and filters ---------- */
function rangeLabel(w) { return `${fDay(w.start)} – ${fDay(w.end)}`; }
function contextLine() {
  const w = windowOf(state.days);
  const parts = [rangeLabel(w)];
  const f = state.f;
  if (f.dest !== "all") parts.push(DEST_SHORT[f.dest]);
  if (f.lang !== "all") parts.push(f.lang + " ads");
  if (f.camp !== "all") parts.push(state.facts.find(x => x.campId === f.camp)?.campName || "1 campaign");
  if (f.q) parts.push(`“${f.q}”`);
  if (f.partner) parts.push("Partner Day included");
  return parts.join(" · ");
}
function renderMeta() {
  const w = windowOf(state.days);
  const lastImport = state.imports.map(r => val(r, F.impDate)).filter(Boolean).sort().pop();
  const parts = [`${fDayLong(w.start)} – ${fDayLong(w.end)}`];
  parts.push(w.all ? "full history" : `compared with the previous ${state.days} days`);
  if (w.end === todayTR()) parts.push("today is partial");
  if (lastImport) $("#sync-line").textContent = "Last sync " + fDateTime(lastImport);
  $("#whoami").textContent = state.me ? (state.me.name || state.me.email) : "";
  parts.push(state.f.partner ? "Partner Day included" : "Partner Day excluded");
  $("#meta").textContent = parts.join(" · ");
}
function renderFilterOptions() {
  const since = addDays(state.maxDay, -89);
  const camps = group(state.facts.filter(f => f.day >= since && (state.f.partner || !f.partner)), "camp").sort((a, b) => b.m.spend - a.m.spend);
  $("#f-camp").replaceChildren(el("option", { value: "all", text: "All campaigns" }), ...camps.map(c => el("option", { value: c.key, text: c.name })));
}
function syncControls() {
  for (const b of $("#range").querySelectorAll("button")) b.setAttribute("aria-checked", String(Number(b.dataset.days) === state.days));
  for (const g of document.querySelectorAll("[data-filter]")) for (const b of g.querySelectorAll("button")) b.setAttribute("aria-checked", String(b.dataset.v === state.f[g.dataset.filter]));
  $("#f-camp").value = state.f.camp; if ($("#f-camp").value !== state.f.camp) $("#f-camp").value = "all";
  $("#f-partner").checked = state.f.partner;
  if ($("#q").value !== state.f.q) $("#q").value = state.f.q;
  for (const b of $("#tabs").querySelectorAll("button")) b.setAttribute("aria-selected", String(b.dataset.tab === state.tab));
  for (const p of document.querySelectorAll("[data-panel]")) p.hidden = p.dataset.panel !== state.tab;
  $("#page-title").textContent = TAB_TITLE[state.tab];
  const on = filtersOn();
  $("#filters").classList.toggle("active", on);
  $("#filters").hidden = state.tab === "actions" || state.tab === "changes";
  $("#reset").hidden = !on;
  $("#filter-note").textContent = on ? "Filtered: " + contextLine() + ". Every chart, table and pop-up on this tab uses this selection." : "";
}

/* ---------- OVERVIEW ---------- */
function signal(level, title, detail, lvlText) {
  return el("div", { class: "signal " + level }, el("span", { class: "lvl", text: lvlText || "" }), el("b", { text: title }), detail ? el("span", { text: detail }) : null);
}
function renderSignals(facts, prev, w) {
  const out = [];
  const t = sum(facts), web = sum(facts.filter(f => f.dest !== "lead")), lead = sum(facts.filter(f => f.dest === "lead"));
  const per = w.all ? "Full history:" : `Last ${state.days} days:`;
  if (web.lpc >= 20 && !web.conv) out.push(signal("crit", `${per} ${fInt(web.lpc)} site clicks, 0 web conversions`,
    `${fTRY(web.cpsc)} spent per site click with no measured conversion. Either the page isn't converting or conversion tracking is missing (inference).`, "Critical"));
  else if (web.conv) out.push(signal("good", `${per} ${fInt(web.conv)} web conversions`, `${fTRY(web.spend / web.conv)} per conversion, site conversion rate ${fPct(web.siteConv)}.`, "Good"));
  if (lead.lfo >= 10) {
    const r = lead.leads / lead.lfo;
    if (r < .1) out.push(signal(r < .03 ? "crit" : "warn", `${fInt(lead.lfo)} form opens, ${fInt(lead.leads)} leads`,
      `Form completion ${fPct(lead.formRate)}. Most people who open the form don't submit it. Check the required fields on the Lead forms tab.`, r < .03 ? "Critical" : "Watch"));
    else out.push(signal("good", `Form completion ${fPct(lead.formRate)}`, `${fInt(lead.leads)} leads from ${fInt(lead.lfo)} opens, ${fTRY(lead.cpl)} per lead.`, "Good"));
  }
  const lp = facts.filter(f => f.m.lpc > 0), lpTot = lp.reduce((s, f) => s + f.m.lpc, 0);
  const mis = lp.filter(f => f.lang !== "?" && f.pageLang !== "?" && f.lang !== f.pageLang).reduce((s, f) => s + f.m.lpc, 0);
  if (lpTot >= 10 && mis / lpTot >= .2) out.push(signal("warn", `${fPct(mis / lpTot * 100)} of site clicks land on a page in another language`,
    `${fInt(mis)} clicks come from ads whose language differs from the landing page. Details on the Post-click tab.`, "Watch"));
  const noUtm = lp.filter(f => !f.utm).reduce((s, f) => s + f.m.lpc, 0);
  if (lpTot >= 10 && noUtm / lpTot >= .2) out.push(signal("warn", `${fInt(noUtm)} site clicks carry no utm_source`,
    "These visits can't be attributed to LinkedIn in site analytics or the CRM.", "Watch"));
  if (prev && !w.all) {
    const p = sum(prev);
    if (p.lpc && t.lpc) { const ch = (t.cpsc - p.cpsc) / p.cpsc; if (Math.abs(ch) >= .2) out.push(signal(ch < 0 ? "good" : "warn", `Cost per site click ${fDelta(ch)}`, `${fTRY(p.cpsc)} → ${fTRY(t.cpsc)} vs the previous ${state.days} days.`, ch < 0 ? "Good" : "Watch")); }
  }
  const ch = changesIn(w.start, w.end);
  if (ch.length) {
    const last = ch[0];
    out.push(signal("info", `${fInt(ch.length)} account changes in this period`, `Latest ${fDay(last.day)}: ${last.entity} · ${last.field}${last.old || last.nw ? ` (${last.old || "—"} → ${last.nw || "—"})` : ""}`, "Info"));
  }
  $("#signals").replaceChildren(...(out.length ? out.slice(0, 6) : [signal("info", "Nothing stands out for this selection.", "", "")]));
}

function daySeries(facts, days, metric) {
  const by = new Map(days.map(d => [d, []]));
  for (const f of facts) by.get(f.day)?.push(f);
  return days.map(d => sum(by.get(d))[metric]);
}
function spark(values) {
  const W = 140, H = 34, pts = values.map((v, i) => [i, v]).filter(([, v]) => v != null);
  const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none", "aria-hidden": "true" });
  if (pts.length < 2) return svg;
  const max = Math.max(...pts.map(p => p[1])) || 1, n = values.length - 1 || 1;
  const xy = ([i, v]) => [(i / n * (W - 2) + 1).toFixed(1), (H - 2 - v / max * (H - 4)).toFixed(1)];
  const d = pts.map((p, i) => (i ? "L" : "M") + xy(p).join(",")).join("");
  svg.append(sv("path", { d: d + `L${xy(pts[pts.length - 1])[0]},${H}L${xy(pts[0])[0]},${H}Z`, fill: "var(--accent-soft)" }));
  svg.append(sv("path", { d, fill: "none", stroke: "var(--mono-bar)", "stroke-width": 1.5, "stroke-linejoin": "round", "vector-effect": "non-scaling-stroke" }));
  return svg;
}
/* ---------- Scorecards: every metric judged on its own ---------- */
const STAGES = [
  { key: "reach", name: "Reach", color: "var(--muted-bar)", pick: f => f, metrics: ["spend", "imp", "cpm"] },
  { key: "interest", name: "Interest", color: "var(--s3)", pick: f => f, metrics: ["clk", "ctr", "cpc", "engRate"] },
  { key: "web", name: "Website", color: "var(--s1)", pick: f => f.filter(x => x.dest !== "lead"), note: "ads without a lead form", metrics: ["lpc", "cpsc", "conv", "siteConv"] },
  { key: "lead", name: "Lead form", color: "var(--s2)", pick: f => f.filter(x => x.dest === "lead"), note: "lead form ads", metrics: ["lfo", "formRate", "leads", "cpl"] },
  { key: "brand", name: "Brand", color: "var(--s4)", pick: f => f, metrics: ["pgc", "fol", "vcr"] },
];
const VERDICT = { strong: ["Strong", 3, "var(--ok)"], par: ["On par", 2, "var(--muted-bar)"], weak: ["Weak", 1, "var(--warn)"], poor: ["Poor", 0, "var(--bad)"], na: ["No baseline", null, "var(--muted-bar)"], info: ["Pacing", null, "var(--accent)"] };
const GUIDE = {
  spend: { info: "Spend pacing against a normal period of the same length. Judge it with the result metrics below, not on its own." },
  imp: { poor: "Delivery is well below normal. Check budgets, bids and ad sets that are limited, paused or ended.", weak: "Delivery is a bit below normal; check for ad sets that stopped or hit their budget.", par: "Delivery is in line with the baseline.", strong: "Delivery is above normal. Keep an eye on CPM and click quality as volume grows." },
  cpm: { poor: "Impressions cost far more than usual. Refresh or widen tired audiences and review manual bids.", weak: "Impressions are getting more expensive; watch frequency on small audiences.", par: "Impression cost is normal.", strong: "Impressions are cheaper than usual." },
  clk: { poor: "Far fewer clicks than usual. Replace the weakest creatives (Fix list) and check delivery.", weak: "Clicks are below normal; test new hooks on the weakest ads.", par: "Click volume is normal.", strong: "Clicks are above normal; move budget toward the ads that earn them." },
  ctr: { poor: "People see the ads but rarely click. Pause the ads with the lowest CTR (Fix list) and test new creative angles.", weak: "CTR is slipping; rotate in new creatives before fatigue sets in.", par: "CTR is in line with the baseline.", strong: "Creatives earn clicks above normal. Scale the best ads." },
  cpc: { poor: "Clicks cost far more than usual: low CTR or expensive audiences. Start with the Fix list.", weak: "Clicks are getting more expensive.", par: "Click cost is normal.", strong: "Clicks are cheaper than usual." },
  engRate: { poor: "Engagement is weak; the message may not fit the audience.", weak: "Engagement is slightly down.", par: "Engagement is normal.", strong: "Engagement is above normal." },
  lpc: { poor: "Far fewer people reach the website than usual. Check website ad sets' delivery and targeting changes.", weak: "Site visits are below normal.", par: "Site visits are normal.", strong: "More people reach the website than usual; make sure the landing page converts them." },
  cpsc: { poor: "Each site visit costs far more than usual. Shift budget to the ads with the cheapest site clicks.", weak: "Site visits are getting more expensive.", par: "Cost per site visit is normal.", strong: "Site visits are cheaper than usual." },
  conv: { poor: "Visitors are not converting. Fix the landing page first (form above the fold, language match) and confirm the Insight Tag records conversions.", weak: "Fewer conversions than usual.", par: "Conversions are normal.", strong: "Conversions are above normal." },
  siteConv: { poor: "The landing page converts far worse than usual: a page or tracking problem, not an ad problem.", weak: "Landing page conversion is slipping.", par: "Landing page conversion is normal.", strong: "The landing page converts better than usual." },
  lfo: { poor: "Few people open the lead form. The offer or the ad's call to action is not compelling.", weak: "Form opens are below normal.", par: "Form opens are normal.", strong: "More people open the form than usual." },
  formRate: { poor: "Most people who open the form leave it. Cut required fields to 3–4 and make the offer concrete.", weak: "Form completion is below normal; review required fields.", par: "Form completion is normal.", strong: "Form completion is above normal." },
  leads: { poor: "Leads are far below normal. The weak step is usually form completion; see the funnel.", weak: "Fewer leads than usual.", par: "Lead volume is normal.", strong: "Leads are above normal." },
  cpl: { poor: "Each lead costs far more than usual.", weak: "Leads are getting more expensive.", par: "Cost per lead is normal.", strong: "Leads are cheaper than usual." },
  pgc: { poor: "Few people visit the LinkedIn page from the ads.", weak: "LinkedIn page visits are slightly down.", par: "LinkedIn page visits are normal.", strong: "More people visit the LinkedIn page than usual." },
  fol: { poor: "Follows are well below normal.", weak: "Follows are slightly down.", par: "Follows are normal.", strong: "Follows are above normal." },
  vcr: { poor: "Few viewers finish the videos. Put the key message in the first 3 seconds and shorten the videos.", weak: "Video completion is slipping.", par: "Video completion is normal.", strong: "Viewers finish the videos more than usual." },
};
const ADDITIVE_DAYS = 90;
function baselineFor(w) {
  // the 90 days before the selected range (or the 90 days before the last 30, for "All")
  const end = addDays(w.all ? addDays(state.maxDay, -29) : w.start, -1);
  return { start: addDays(end, -(ADDITIVE_DAYS - 1)), end };
}
function bestMonth(stage, k, days, excludeFrom) {
  const def = M[k], byMonth = new Map();
  for (const f of stage.pick(state.facts.filter(x => inScope(x) && x.day < excludeFrom))) { if (!byMonth.has(f.month)) byMonth.set(f.month, []); byMonth.get(f.month).push(f); }
  let best = null, bestKey = null;
  for (const [mo, fs] of byMonth) {
    const s = sum(fs); if (s.imp < 1000) continue;
    const dim = new Date(Date.UTC(+mo.slice(0, 4), +mo.slice(5, 7), 0)).getUTCDate();
    const v = def.add ? s[k] / dim * days : s[k];
    if (v == null || (def.dir === "up" && v <= 0)) continue;
    if (best == null || (def.dir === "down" ? v < best : v > best)) { best = v; bestKey = mo; }
  }
  return best == null ? null : { v: best, month: bestKey };
}
function judge(k, cur, base, curVolume) {
  const def = M[k];
  if (def.dir === "neutral") return "info";
  if (base == null || !Number.isFinite(base) || base === 0) return cur ? "na" : "na";
  if (cur == null) return curVolume ? "poor" : "na";
  const r = def.dir === "up" ? cur / base : cur ? base / cur : 0;
  return r >= 1.15 ? "strong" : r >= .9 ? "par" : r >= .7 ? "weak" : "poor";
}
function scoreModel(facts, prev, w) {
  const days = w.all ? daysOf(w).length : state.days;
  const b = baselineFor(w);
  const baseAll = factsIn(b.start, b.end);
  const out = [];
  for (const st of STAGES) {
    const cf = st.pick(facts), bf = st.pick(baseAll), pf = prev ? st.pick(prev) : null;
    const cur = sum(cf), base = sum(bf), pv = pf ? sum(pf) : null;
    const cards = st.metrics.map(k => {
      const def = M[k];
      const baseV = def.add ? (bf.length ? base[k] / ADDITIVE_DAYS * days : null) : base[k];
      const vol = k === "conv" || k === "siteConv" ? cur.lpc : k === "formRate" || k === "leads" || k === "cpl" ? cur.lfo : cur.imp;
      let v = judge(k, cur[k], baseV, vol);
      if ((k === "conv" || k === "leads") && !cur[k] && vol >= (k === "conv" ? 20 : 10)) v = "poor";
      return { k, def, stage: st, facts: cf, cur: cur[k], prev: pv ? pv[k] : null, base: baseV, best: bestMonth(st, k, days, w.start), verdict: v };
    });
    const scored = cards.map(c => VERDICT[c.verdict][1]).filter(x => x != null);
    out.push({ stage: st, cards, score: scored.length ? scored.reduce((a, x) => a + x, 0) / scored.length : null, cur });
  }
  return { stages: out, days, base: b };
}
function deltaEl(def, v, p) {
  if (p == null || !Number.isFinite(p) || p === 0 || v == null) return el("span", { class: "dlt flat", text: p === 0 && v > 0 ? "▲ up from 0" : "no previous data" });
  const ch = (v - p) / p, better = def.dir === "up" ? ch > 0 : def.dir === "down" ? ch < 0 : null;
  return el("span", { class: "dlt " + (better == null || Math.abs(ch) < .005 ? "flat" : better ? "good" : "bad"), text: (better === true ? "▲ " : better === false ? "▼ " : "") + fDelta(ch) + " vs prev." });
}
function bulletChart(c) {
  const vals = [c.cur, c.base, c.best?.v].filter(v => v != null && Number.isFinite(v));
  const max = Math.max(...vals, 0) * 1.15 || 1;
  const pct = v => Math.max(0, Math.min(100, v / max * 100));
  const vc = VERDICT[c.verdict][2];
  const box = el("div", { class: "bullet", style: `--vc:${vc}`, role: "img", "aria-label": `${c.def.label}: ${c.def.f(c.cur)}; baseline ${c.def.f(c.base)}${c.best ? "; best month " + c.def.f(c.best.v) : ""}` },
    el("div", { class: "track" }), c.cur != null ? el("div", { class: "fill", style: `width:${pct(c.cur)}%` }) : null,
    c.base != null ? el("div", { class: "mk", style: `left:calc(${pct(c.base)}% - 1px)`, title: "Baseline " + c.def.f(c.base) }) : null,
    c.best ? el("div", { class: "mk best", style: `left:calc(${pct(c.best.v)}% - 1px)`, title: `Best month (${monthName(c.best.month)}) ${c.def.f(c.best.v)}` }) : null);
  const legend = el("div", { class: "bullet-l" }, el("i", { text: "Baseline " + c.def.f(c.base) }), c.best ? el("i", { class: "best", text: `Best ${MON[+c.best.month.slice(5) - 1]} ${c.best.month.slice(2, 4)}: ${c.def.f(c.best.v)}` }) : el("span", { text: "" }));
  return [box, legend];
}
function scoreCard(c, days, opts = {}) {
  const [label] = VERDICT[c.verdict];
  const card = el("button", { type: "button", class: "sc", style: `--vc:${VERDICT[c.verdict][2]}`, title: `${c.def.label}: ads behind it`, "data-stage": c.stage.key },
    el("div", { class: "sc-top" }, el("div", {}, el("span", { class: "sc-stage", text: c.stage.name }), el("span", { class: "sc-name", text: c.def.label })),
      el("span", { class: "verdict " + c.verdict, text: label })),
    el("div", { class: "sc-val" }, el("b", { text: c.def.f(c.cur) }), deltaEl(c.def, c.cur, c.prev)),
    ...bulletChart(c),
    days && !opts.compact ? sparkSvg(daySeries(c.facts, days, c.k), VERDICT[c.verdict][2]) : null,
    !opts.compact ? el("div", { class: "guide" }, el("b", { text: "What to do: " }), (GUIDE[c.k] && (GUIDE[c.k][c.verdict] || GUIDE[c.k].par)) || "—") : null);
  card.addEventListener("click", () => openDrill({ title: `${c.def.label} · ${c.stage.name}`, facts: c.facts, group: "ad", sortKey: c.def.add ? c.k : "spend" }));
  return card;
}
function sparkSvg(values, color) {
  const W = 300, H = 38, pts = values.map((v, i) => [i, v]).filter(([, v]) => v != null);
  const svg = sv("svg", { class: "spark", viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none", "aria-hidden": "true" });
  if (pts.length < 2) return svg;
  const max = Math.max(...pts.map(p => p[1])) || 1, n = values.length - 1 || 1;
  const xy = ([i, v]) => [(i / n * (W - 2) + 1).toFixed(1), (H - 3 - v / max * (H - 6)).toFixed(1)];
  const d = pts.map((p, i) => (i ? "L" : "M") + xy(p).join(",")).join("");
  svg.append(sv("path", { d: d + `L${xy(pts[pts.length - 1])[0]},${H}L${xy(pts[0])[0]},${H}Z`, fill: color, "fill-opacity": ".12" }));
  svg.append(sv("path", { d, fill: "none", stroke: color, "stroke-width": 2, "stroke-linejoin": "round", "vector-effect": "non-scaling-stroke" }));
  return svg;
}
function renderScorecards(model, days) {
  $("#scorecards").replaceChildren(...model.stages.flatMap(s => s.cards.map(c => scoreCard(c, days))));
}
function ring(score, color) {
  const svg = sv("svg", { viewBox: "0 0 54 54", "aria-hidden": "true" }), r = 22, C = 2 * Math.PI * r;
  svg.append(sv("circle", { cx: 27, cy: 27, r, fill: "none", stroke: "rgba(255,255,255,.12)", "stroke-width": 6 }));
  if (score != null) svg.append(sv("circle", { cx: 27, cy: 27, r, fill: "none", stroke: color, "stroke-width": 6, "stroke-linecap": "round", "stroke-dasharray": `${Math.max(.02, score / 3) * C} ${C}`, transform: "rotate(-90 27 27)" }));
  svg.append(svText(27, 31, score == null ? "–" : String(Math.round(score / 3 * 100)), { "text-anchor": "middle", fill: "#fff", "font-size": "12", "font-weight": "700" }));
  return svg;
}
const scoreWord = s => s == null ? "No baseline" : s >= 2.5 ? "Strong" : s >= 1.6 ? "On par" : s >= .8 ? "Weak" : "Poor";
const scoreColor = s => s == null ? "#8fa3bf" : s >= 2.5 ? "#4cc58e" : s >= 1.6 ? "#9fb0c8" : s >= .8 ? "#e2a33b" : "#ff7b72";
function renderHero(model, facts, prev, w) {
  const scored = model.stages.filter(s => s.score != null && s.cur.imp);
  const best = scored.slice().sort((a, b) => b.score - a.score)[0], worst = scored.slice().sort((a, b) => a.score - b.score)[0];
  const t = sum(facts), p = prev ? sum(prev) : null;
  let headline = "Not enough history to judge this range yet.";
  if (best && worst && best !== worst) headline = `${best.stage.name} is ${scoreWord(best.score).toLowerCase()}, ${worst.stage.name.toLowerCase()} is ${scoreWord(worst.score).toLowerCase()}.`;
  else if (best) headline = `All stages are ${scoreWord(best.score).toLowerCase()} against the baseline.`;
  const poorCards = model.stages.flatMap(s => s.cards).filter(c => c.verdict === "poor");
  const sub = poorCards.length ? `${poorCards.length} metric${poorCards.length > 1 ? "s" : ""} rated poor: ${poorCards.slice(0, 4).map(c => `${c.def.label.toLowerCase()} (${c.stage.name.toLowerCase()})`).join(", ")}${poorCards.length > 4 ? " and more" : ""}. Start with the cards marked Poor below, then the Fix list.` : "No metric is rated poor against the baseline.";
  const stat = (label, k) => {
    const v = t[k], pv = p ? p[k] : null, def = M[k];
    let d = el("small", { class: "flat", text: w.all ? "full history" : "no previous data" });
    if (pv) { const ch = (v - pv) / pv, better = def.dir === "up" ? ch > 0 : def.dir === "down" ? ch < 0 : null; d = el("small", { class: better == null ? "flat" : better ? "good" : "bad", text: fDelta(ch) + " vs prev." }); }
    return el("div", {}, el("span", { text: label }), el("b", { text: def.f(v) }), d);
  };
  $("#hero").replaceChildren(
    el("div", { class: "hero-top" },
      el("div", {}, el("div", { class: "hero-kicker", text: `Health check · ${rangeLabel(w)} vs baseline ${fDay(model.base.start)} – ${fDay(model.base.end)}` }), el("h2", { text: headline }), el("p", { class: "sub", text: sub })),
      el("div", { class: "hero-stats" }, stat("Spend", "spend"), stat("Site clicks", "lpc"), stat("Results", "res"), stat("Cost per result", "cpr"))),
    el("div", { class: "dials" }, ...model.stages.map(s => {
      const poor = s.cards.filter(c => c.verdict === "poor").length, weak = s.cards.filter(c => c.verdict === "weak").length;
      const b = el("button", { type: "button", class: "dial", title: `Jump to the ${s.stage.name} cards` }, ring(s.score, scoreColor(s.score)),
        el("div", {}, el("div", { class: "dl", text: s.stage.name }), el("div", { class: "dv", text: s.cur.imp ? scoreWord(s.score) : "No data" }),
          el("div", { class: "dn", text: poor || weak ? [poor ? `${poor} poor` : "", weak ? `${weak} weak` : ""].filter(Boolean).join(" · ") : `${s.cards.length} metrics` })));
      b.addEventListener("click", () => document.querySelector(`#scorecards [data-stage="${s.stage.key}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
      return b;
    })));
}

/* ---------- Funnel drawn as tapering stages ---------- */
function renderFunnel(facts) {
  const paths = [["web", "Website path", fs => fs.filter(f => f.dest !== "lead"), [["imp", "Impressions"], ["clk", "Clicks"], ["lpc", "Site clicks"], ["conv", "Web conversions"]]],
    ["lead", "Lead form path", fs => fs.filter(f => f.dest === "lead"), [["imp", "Impressions"], ["clk", "Clicks"], ["lfo", "Form opens"], ["leads", "Leads"]]]];
  const blocks = [];
  for (const [d, title, pick, steps] of paths) {
    const fs = pick(facts), t = sum(fs);
    if (!t.imp) continue;
    const vals = steps.map(([k]) => t[k]);
    const rates = vals.map((v, i) => i && vals[i - 1] ? v / vals[i - 1] : null);
    let worst = null; rates.forEach((r, i) => { if (r != null && (worst == null || r < rates[worst])) worst = i; });
    const W = 560, bandH = 34, gap = 22, H = steps.length * bandH + (steps.length - 1) * gap, labelW = 120, maxW = W - labelW - 10;
    const wOf = v => v > 0 ? Math.max(18, Math.log10(v + 1) / Math.log10(vals[0] + 1) * maxW) : 6;
    const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": title + ": " + steps.map(([, n], i) => `${n} ${fInt(vals[i])}`).join(", ") });
    steps.forEach(([k, name], i) => {
      const y = i * (bandH + gap), w0 = wOf(vals[i]), w1 = i < steps.length - 1 ? wOf(vals[i + 1]) : w0 * .9;
      const cx = labelW + maxW / 2;
      const g = sv("g", { class: "stage", tabindex: "0", role: "button", "aria-label": `${name}: ${fInt(vals[i])}` });
      g.append(sv("path", { d: `M${cx - w0 / 2},${y} H${cx + w0 / 2} L${cx + w1 / 2},${y + bandH} H${cx - w1 / 2} Z`, fill: DEST_C[d], "fill-opacity": String(1 - i * .16) }));
      g.append(svText(cx, y + bandH / 2 + 5, fInt(vals[i]), { "text-anchor": "middle", class: "lbl" }));
      g.append(svText(0, y + bandH / 2 + 4, name, {}));
      onActivate(g, () => openDrill({ title: `${name} · ${title}`, facts: fs, group: "ad", sortKey: k }));
      svg.append(g);
      if (i) svg.append(svText(cx, y - 7, rates[i] == null ? "previous step was 0" : `↓ ${fPct(rates[i] * 100)} continue${i === worst ? " · biggest drop-off" : ""}`, { "text-anchor": "middle", class: "drop" + (i === worst ? " worst" : "") }));
    });
    blocks.push(el("div", { class: "fpath" }, el("h3", {}, el("span", { style: `--c:${DEST_C[d]}`, text: title }), el("small", { text: fTRY(t.spend) + " spent" })), svg));
  }
  $("#funnel").replaceChildren(blocks.length ? el("div", { class: "fviz" }, ...blocks) : empty("No data for this selection."));
}

function bulletList(text) {
  const lines = txt(text).split(/\n+/).map(s => s.replace(/^\s*[-•*]\s*/, "").trim()).filter(Boolean);
  return lines.length ? el("ul", {}, ...lines.map(l => el("li", { text: l }))) : null;
}
function renderInsight() {
  const notes = state.notes.filter(n => String(val(n, F.noteTitle) || "").startsWith(NOTE_PREFIX))
    .sort((a, b) => String(val(b, F.noteDate) || "").localeCompare(String(val(a, F.noteDate) || "")));
  const n = notes[0], body = $("#insight-body");
  if (!n) { $("#insight-date").textContent = ""; body.replaceChildren(empty("No morning analysis yet. It appears after the 08:00 sync.")); return; }
  const d = val(n, F.noteDate);
  $("#insight-date").textContent = d ? fDateTime(d) : String(val(n, F.noteTitle));
  const done = val(n, F.actionTaken);
  const older = notes.slice(1, 15);
  body.replaceChildren(...[
    el("p", { class: "note", text: "Written by the morning sync. Lines marked (inference) are interpretations." }),
    el("div", { class: "insight-cols" },
      el("div", {}, el("h3", { text: "Findings" }), bulletList(val(n, F.observation)) || empty("—")),
      el("div", {}, el("h3", { text: "Recommendations" }), bulletList(val(n, F.nextTest)) || empty("—"))),
    done ? el("p", { class: "done", text: "Sync: " + txt(done) }) : null,
    older.length ? el("details", { class: "hist" }, el("summary", { text: `Earlier analyses (${older.length})` }),
      ...older.map(x => el("details", { class: "hist" }, el("summary", { text: String(val(x, F.noteTitle) || "") }),
        el("div", { class: "body", text: ["Findings:", txt(val(x, F.observation)) || "—", "", "Recommendations:", txt(val(x, F.nextTest)) || "—"].join("\n") })))) : null].filter(Boolean));
}

/* ---------- Trend with change markers ---------- */
function niceMax(v) { if (!v) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); for (const m of [1, 2, 2.5, 5, 10]) if (v <= m * p) return m * p; return 10 * p; }
function yAxis(svg, W, H, m, max, fmt) {
  for (let i = 0; i <= 4; i++) {
    const y = m.t + (H - m.t - m.b) * (1 - i / 4);
    svg.append(sv("line", { x1: m.l, x2: W - m.r, y1: y, y2: y, stroke: "var(--grid)" }));
    svg.append(svText(m.l - 6, y + 4, fmt(max * i / 4), { "text-anchor": "end" }));
  }
}
const topRounded = (x, y, w, h, r) => { r = Math.min(r, w / 2, h); return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`; };
const TREND_METRICS = ["lpc", "spend", "clk", "imp", "conv", "lfo", "leads", "pgc", "ctr", "cpsc", "cpc", "cpm"];
function axisFmt(def) { return def.f === fTRY ? shortNum : def.f === fPct ? v => nf1.format(v) + "%" : shortNum; }

function renderTrend(facts, days) {
  const k = state.trend, def = M[k], box = $("#chart-trend");
  if (days.length > 120) days = days.slice(-120);
  const W = Math.max(320, box.clientWidth || 900), H = 300, m = { t: 22, r: 10, b: 26, l: 56 };
  const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `${def.label} by day` });
  const byDay = new Map(days.map(d => [d, []])); for (const f of facts) byDay.get(f.day)?.push(f);
  const series = DEST_ORDER.filter(d => facts.some(f => f.dest === d && f.m.imp));
  const rows = days.map(d => { const fs = byDay.get(d); return { day: d, fs, all: sum(fs), parts: Object.fromEntries(series.map(s => [s, sum(fs.filter(f => f.dest === s))])) }; });
  const max = niceMax(Math.max(0, ...rows.map(r => r.all[k] ?? 0)));
  yAxis(svg, W, H, m, max, axisFmt(def));
  const n = rows.length, step = (W - m.l - m.r) / n, bw = Math.max(3, Math.min(28, step * .68));
  const y = v => m.t + (H - m.t - m.b) * (1 - v / max);
  const every = Math.max(1, Math.ceil(n / Math.floor((W - m.l - m.r) / 62)));
  const showLabel = i => i === n - 1 || (i % every === 0 && (n - 1 - i) * step >= 46);
  const chByDay = new Map(); for (const c of state.changes) { if (!chByDay.has(c.day)) chByDay.set(c.day, []); chByDay.get(c.day).push(c); }
  let line = "";
  rows.forEach((r, i) => {
    const x = m.l + step * i, cx = x + step / 2;
    const g = sv("g");
    const hit = sv("rect", { class: "hit", x, y: m.t, width: step, height: H - m.t - m.b, tabindex: "0", role: "button", "aria-label": `${fDayLong(r.day)}: ${def.f(r.all[k])}` });
    g.append(hit, sv("rect", { class: "hl", x: x + 1, y: m.t, width: step - 2, height: H - m.t - m.b, rx: 4 }));
    if (def.add) {
      let base = 0; const segs = series.map(s => [s, r.parts[s][k] || 0]).filter(([, v]) => v > 0);
      segs.forEach(([s, v], j) => {
        const y0 = y(base), y1 = y(base + v), h = Math.max(0, y0 - y1 - (j ? 2 : 0));
        g.append(j === segs.length - 1 ? sv("path", { d: topRounded(cx - bw / 2, y1, bw, h, 4), fill: DEST_C[s] }) : sv("rect", { x: cx - bw / 2, y: y1, width: bw, height: h, fill: DEST_C[s] }));
        base += v;
      });
    } else if (r.all[k] != null) {
      line += (line ? "L" : "M") + cx.toFixed(1) + "," + y(r.all[k]).toFixed(1);
      g.append(sv("circle", { cx, cy: y(r.all[k]), r: 4, fill: "var(--mono-bar)", stroke: "var(--panel)", "stroke-width": 2 }));
    }
    const tipRows = def.add ? [...series.map(s => [DEST_C[s], DEST_SHORT[s], def.f(r.parts[s][k])]), [null, "Total", def.f(r.all[k])]] : [[null, def.label, def.f(r.all[k])], [null, "Spend", fTRY(r.all.spend)], [null, "Site clicks", fInt(r.all.lpc)]];
    const chs = chByDay.get(r.day) || [];
    if (chs.length) tipRows.push([ "var(--s4)", `${chs.length} account change${chs.length > 1 ? "s" : ""}`, "" ]);
    hover(hit, fDayLong(r.day), tipRows, "Click for that day's ads");
    onActivate(hit, () => { hideTip(); openDrill({ title: fDayLong(r.day), sub: def.label, facts: r.fs, group: "ad", sortKey: def.add ? k : "spend" }); });
    svg.append(g);
    if (showLabel(i)) svg.append(svText(cx, H - 8, fDay(r.day), { "text-anchor": "middle" }));
    if (chs.length) {
      const mk = sv("g", { class: "mark", tabindex: "0", role: "button", "aria-label": `${fDayLong(r.day)}: ${chs.length} changes` });
      mk.append(sv("line", { x1: cx, x2: cx, y1: 12, y2: H - m.b }), sv("circle", { cx, cy: 9, r: 5 }));
      hover(mk, `${fDayLong(r.day)} · changes`, chs.slice(0, 6).map(c => [null, `${c.entity.slice(0, 38)} · ${c.field}`, c.nw ? `${(c.old || "—").slice(0, 14)} → ${c.nw.slice(0, 14)}` : c.type])
        .concat(chs.length > 6 ? [[null, `+${chs.length - 6} more`, ""]] : []), "Click to open the Changes tab");
      onActivate(mk, () => { hideTip(); setTab("changes"); });
      svg.append(mk);
    }
  });
  if (line) svg.insertBefore(sv("path", { d: line, fill: "none", stroke: "var(--mono-bar)", "stroke-width": 2, "stroke-linejoin": "round", "pointer-events": "none" }), svg.querySelector("g"));
  const legend = el("div", { class: "legend" }, ...(def.add && series.length > 1 ? series.map(s => el("span", { style: `--c:${DEST_C[s]}`, text: DEST_SHORT[s] })) : []),
    rows.some(r => chByDay.has(r.day)) ? el("span", { style: "--c:var(--s4)", text: "Account change (ChangeLog)" }) : null);
  $("#trend-note").textContent = (def.add ? "Stacked by destination. " : "Daily rate for the whole selection. ") + "Click a day for its ads, or a purple marker for that day's account changes." + (days.length >= 120 && state.days === 0 ? " Showing the last 120 days." : "");
  box.replaceChildren(svg, legend);
}

/* ---------- POST-CLICK ---------- */
function renderPages(facts) {
  const rows = group(facts.filter(f => f.m.lpc > 0 || f.m.conv > 0), "page");
  for (const r of rows) {
    r.ads = new Set(r.facts.filter(f => f.m.lpc > 0).map(f => f.adId)).size;
    r.adSets = new Set(r.facts.filter(f => f.m.lpc > 0).map(f => f.adSetId)).size;
    r.camps = new Set(r.facts.filter(f => f.m.lpc > 0).map(f => f.campId)).size;
    const adLang = new Map(); for (const f of r.facts) adLang.set(f.lang, (adLang.get(f.lang) || 0) + f.m.lpc);
    r.enShare = r.m.lpc ? (adLang.get("EN") || 0) / r.m.lpc * 100 : null;
  }
  const tot = rows.reduce((s, r) => s + r.m.lpc, 0);
  const cols = [
    { key: "name", label: "Landing page", get: r => r.name, cls: "name", cell: r => el("div", {}, el("span", { class: "nm", text: r.name }),
      el("span", { class: "tags" }, el("span", { class: "tag", text: "Page: " + r.sample.pageLang }), AUDIT[r.key] ? el("span", { class: "tag", text: "Form: " + AUDIT[r.key].form }) : el("span", { class: "tag", text: "Not audited" }))) },
    { key: "camps", label: "Campaigns", get: r => r.camps, cell: r => fInt(r.camps) },
    { key: "adSets", label: "Ad sets", get: r => r.adSets, cell: r => fInt(r.adSets) },
    { key: "ads", label: "Ads", get: r => r.ads, cell: r => fInt(r.ads) },
    { key: "lpc", label: "Site clicks", get: r => r.m.lpc, cell: r => fInt(r.m.lpc) },
    { key: "share", label: "Share", get: r => tot ? r.m.lpc / tot : 0, cell: r => tot ? fPct(r.m.lpc / tot * 100) : "—" },
    { key: "enShare", label: "From EN ads", get: r => r.enShare, cell: r => fPct(r.enShare) },
    { key: "spend", label: "Spend", get: r => r.m.spend, cell: r => fTRY(r.m.spend) },
    { key: "cpsc", label: "Cost / site click", get: r => r.m.cpsc, cell: r => fTRY(r.m.cpsc) },
    { key: "conv", label: "Web conv.", get: r => r.m.conv, cell: r => fInt(r.m.conv) },
    { key: "siteConv", label: "Conv. rate", get: r => r.m.siteConv, cell: r => fPct(r.m.siteConv) },
  ];
  const maxL = Math.max(1, ...rows.map(r => r.m.lpc));
  $("#page-bars").replaceChildren(...rows.filter(r => r.m.lpc > 0).sort((a, b) => b.m.lpc - a.m.lpc).map(r => {
    const tr = r.facts.filter(f => f.lang === "TR").reduce((s, f) => s + f.m.lpc, 0), en = r.facts.filter(f => f.lang === "EN").reduce((s, f) => s + f.m.lpc, 0), un = r.m.lpc - tr - en;
    const row = el("div", { class: "pbar", tabindex: "0", role: "button" },
      el("div", { class: "pn" }, r.name, el("small", { text: `Page ${r.sample.pageLang} · form: ${AUDIT[r.key]?.form || "not audited"} · ${fInt(r.ads)} ads` })),
      el("div", { class: "pt", style: `width:${r.m.lpc / maxL * 100}%` }, tr ? el("i", { style: `flex:${tr};background:var(--s3)` }) : null, en ? el("i", { style: `flex:${en};background:var(--s4)` }) : null, un > 0 ? el("i", { style: `flex:${un};background:var(--muted-bar)` }) : null),
      el("div", { class: "pv", text: `${fInt(r.m.lpc)} clicks · ${fInt(r.m.conv)} conv.` }));
    hover(row, r.name, [["var(--s3)", "From TR ads", fInt(tr)], ["var(--s4)", "From EN ads", fInt(en)], [null, "Cost / site click", fTRY(r.m.cpsc)]], "Click for the ads");
    onActivate(row, () => { hideTip(); openDrill({ title: r.name, sub: "Landing page", facts: r.facts, group: "ad", sortKey: "lpc" }); });
    return row;
  }), el("div", { class: "legend" }, el("span", { style: "--c:var(--s3)", text: "Site clicks from TR ads" }), el("span", { style: "--c:var(--s4)", text: "from EN ads" }), el("span", { style: "--c:var(--muted-bar)", text: "language unknown" })));
  state.pageSort = state.pageSort || { key: "lpc", dir: -1 };
  $("#pages-note").textContent = `${rows.length} pages · ${fInt(tot)} site clicks · ${contextLine()}`;
  dataTable($("#pages-table"), { rows, cols, sort: state.pageSort, onSort: s => { state.pageSort = s; renderPages(currentFacts()); },
    onRow: r => openDrill({ title: r.name, sub: "Landing page", facts: r.facts, group: "ad", sortKey: "lpc" }) });
  return rows;
}
function renderLangMatrix(facts) {
  const lp = facts.filter(f => f.m.lpc > 0);
  const cell = (a, p) => lp.filter(f => f.lang === a && f.pageLang === p);
  const tot = lp.reduce((s, f) => s + f.m.lpc, 0);
  if (!tot) { $("#lang-matrix").replaceChildren(empty("No site clicks in this selection.")); return; }
  const t = el("table", { class: "matrix" }, el("thead", {}, el("tr", {}, el("th", { class: "rowh", text: "Ad ↓ / Page →" }), el("th", { text: "TR page" }), el("th", { text: "EN page" }))));
  const tb = el("tbody");
  for (const a of ["TR", "EN"]) {
    const tr = el("tr", {}, el("th", { class: "rowh", text: a + " ads" }));
    for (const p of ["TR", "EN"]) {
      const fs = cell(a, p), c = fs.reduce((s, f) => s + f.m.lpc, 0), conv = fs.reduce((s, f) => s + f.m.conv, 0);
      const td = el("td", { class: c ? (a === p ? "ok" : "mis") : null, tabindex: c ? "0" : null, role: c ? "button" : null },
        el("b", { text: fInt(c) }), el("small", { text: c ? `${fPct(c / tot * 100)} · ${fInt(conv)} conv.${a !== p ? " · language mismatch" : ""}` : "—" }));
      if (c) { td.style.cursor = "pointer"; onActivate(td, () => openDrill({ title: `${a} ads → ${p} page`, facts: fs, group: "ad", sortKey: "lpc" })); }
      tr.append(td);
    }
    tb.append(tr);
  }
  t.append(tb);
  const unk = lp.filter(f => f.lang === "?" || f.pageLang === "?").reduce((s, f) => s + f.m.lpc, 0);
  $("#lang-matrix").replaceChildren(t, el("p", { class: "note", style: "margin-top:8px", text: `Ad language comes from the _En/_Tr suffix in the ad set or ad name.${unk ? ` ${fInt(unk)} clicks have an unknown ad or page language.` : ""}` }));
}
function renderUtm(facts) {
  const lp = facts.filter(f => f.m.lpc > 0);
  const yes = lp.filter(f => f.utm).reduce((s, f) => s + f.m.lpc, 0), no = lp.filter(f => !f.utm).reduce((s, f) => s + f.m.lpc, 0), tot = yes + no;
  if (!tot) { $("#utm").replaceChildren(empty("No site clicks in this selection.")); return; }
  const missing = group(lp.filter(f => !f.utm), "ad").sort((a, b) => b.m.lpc - a.m.lpc);
  const campTags = new Map(); for (const f of lp) { const c = (f.url.match(/[?&]utm_campaign=([^&#]+)/i) || [])[1]; if (c) campTags.set(decodeURIComponent(c), (campTags.get(decodeURIComponent(c)) || 0) + f.m.lpc); }
  const bar = el("div", { class: "stackbar", role: "img", "aria-label": `with utm_source ${yes}, without ${no}` },
    yes ? el("i", { style: `width:${yes / tot * 100}%;background:var(--s1)` }) : null, no ? el("i", { style: `width:${no / tot * 100}%;background:var(--s2)` }) : null);
  $("#utm").replaceChildren(bar,
    el("div", { class: "kv" }, el("i", { style: "--c:var(--s1)" }), el("span", { text: "With utm_source" }), el("b", { text: `${fInt(yes)} · ${fPct(yes / tot * 100)}` }),
      el("i", { style: "--c:var(--s2)" }), el("span", { text: "Without utm_source" }), el("b", { text: `${fInt(no)} · ${fPct(no / tot * 100)}` })),
    campTags.size ? el("p", { class: "note", style: "margin:10px 0 0", text: "utm_campaign values: " + [...campTags].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} (${fInt(v)})`).join(", ") }) : null,
    missing.length ? el("p", { class: "note", style: "margin:12px 0 0", text: "Ads without utm_source (by site clicks)" }) : null,
    missing.length ? el("ul", { class: "mini-list" }, ...missing.slice(0, 12).map(r => { const li = el("li", { tabindex: "0", style: "cursor:pointer", title: r.sample.url }, el("span", { text: r.name }), el("b", { text: fInt(r.m.lpc) })); onActivate(li, () => openDrill({ title: r.name, sub: "Ad without utm_source", facts: r.facts, group: "day" })); return li; })) : null);
}
function renderAudit(pageRows) {
  const byKey = new Map(pageRows.map(r => [r.key, r]));
  const keys = [...new Set([...pageRows.slice().sort((a, b) => b.m.lpc - a.m.lpc).map(r => r.key).filter(k => AUDIT[k]), ...Object.keys(AUDIT).filter(k => k !== "workiom.com/en")])];
  $("#audit").replaceChildren(...keys.map(k => {
    const a = AUDIT[k], r = byKey.get(k);
    return el("div", { class: "acard" }, el("h3", { text: k }),
      el("div", { class: "facts" }, el("span", { class: "tag", text: "Language: " + a.lang }), el("span", { class: "tag", text: "Form: " + a.form })),
      el("ul", {}, ...a.items.map(([lvl, t]) => el("li", { class: lvl, text: t }))),
      el("p", { class: "live", text: r ? `Selected period: ${fInt(r.m.lpc)} site clicks, ${fInt(r.m.conv)} web conversions, ${fTRY(r.m.cpsc)} per site click.` : "No site clicks to this page in the selected period." }));
  }));
}

/* ---------- LEAD FORMS ---------- */
const hasTR = s => /[çğışöüİÇĞŞÖÜ]/.test(s);
function renderForms(facts, prev, days) {
  const lead = fs => fs.filter(f => f.dest === "lead");
  { const w = windowOf(state.days), model = scoreModel(facts, prev, w); const st = model.stages.find(x => x.stage.key === "lead"); $("#form-kpis").replaceChildren(...st.cards.map(c => scoreCard(c, days, { compact: true }))); }
  const byAd = new Map(); for (const f of facts) { if (!byAd.has(f.adId)) byAd.set(f.adId, []); byAd.get(f.adId).push(f); }
  const cards = state.forms.map(r => {
    const adIds = links(val(r, F.fAd)).map(x => x.id);
    const camps = links(val(r, F.fCampaign));
    const fs = adIds.flatMap(id => byAd.get(id) || []);
    const partner = camps.some(c => { const cm = state.campById.get(c.id); return PARTNER_IDS.has(String(val(cm, F.cId) || "")) || /partner/i.test(c.label || val(cm, F.cName) || ""); });
    return { r, adIds, camps, fs, m: sum(fs), partner };
  }).filter(x => state.f.partner || !x.partner).sort((a, b) => b.m.lfo - a.m.lfo || b.m.spend - a.m.spend);
  if (!cards.length) { $("#forms").replaceChildren(empty("No forms in the Lead Gen Forms list.")); return; }
  $("#forms").replaceChildren(...cards.map(({ r, adIds, camps, fs, m }) => {
    const qs = txt(val(r, F.fQuestions)).split(/\n+/).map(s => s.replace(/^\s*\d+[.)]\s*/, "").trim()).filter(Boolean);
    const req = qs.filter(q => /zorunlu|required/i.test(q));
    const offer = txt(val(r, F.fOffer)).trim(), thanks = txt(val(r, F.fThanks)).trim(), head = String(val(r, F.fHeadline) || "");
    const qLang = qs.length ? (hasTR(qs.join(" ")) ? "TR" : "EN") : null, tLang = thanks ? (hasTR(thanks) ? "TR" : "EN") : null;
    const flags = [];
    if (req.length >= 6) flags.push(["bad", `${req.length} required fields`]); else if (req.length) flags.push(["good", `${req.length} required fields`]);
    if (req.some(q => /telefon|phone/i.test(q))) flags.push(["warn", "Phone required"]);
    if (req.some(q => /\?/.test(q))) flags.push(["warn", "Required open question"]);
    if (qLang && tLang && qLang !== tLang) flags.push(["bad", `Thank-you message ${tLang}, form ${qLang} (inference)`]);
    if (!offer) flags.push(["warn", "No offer text"]);
    if (!val(r, F.fPrivacy)) flags.push(["warn", "No privacy link"]);
    const card = el("article", { class: "fcard" + (fs.length ? "" : " idle") },
      el("div", {}, el("h3", { text: String(val(r, F.fName) || "Unnamed form") }),
        el("div", { class: "sub2", text: [`Form ID ${val(r, F.fId) || "—"}`, camps.map(c => c.label).filter(Boolean).join(", "), `${adIds.length} linked ads`].filter(Boolean).join(" · ") })),
      el("div", { class: "fstats" },
        el("div", {}, el("span", { text: "Opens" }), el("b", { text: fInt(m.lfo) })),
        el("div", { class: m.lfo >= 10 && !m.leads ? "bad" : null }, el("span", { text: "Leads" }), el("b", { text: fInt(m.leads) })),
        el("div", {}, el("span", { text: "Completion" }), el("b", { text: fPct(m.formRate) })),
        el("div", {}, el("span", { text: "Spend" }), el("b", { text: fTRY(m.spend) }))),
      flags.length ? el("div", { class: "flags" }, ...flags.map(([c, t]) => el("span", { class: "flag " + c, text: t }))) : null,
      qs.length ? el("div", { class: "fblock" }, el("h4", { text: `Questions (${qs.length})` }), el("ul", { class: "qlist" }, ...qs.map(q => el("li", { class: /zorunlu|required/i.test(q) ? "req" : null, text: q.replace(/\s*\((zorunlu|required)\)/i, "") })))) : null,
      head || offer ? el("div", { class: "fblock" }, el("h4", { text: "Headline and offer" }), el("p", { text: [head, offer].filter(Boolean).join("\n") })) : null,
      thanks ? el("div", { class: "fblock" }, el("h4", { text: "Thank-you message" }), el("p", { text: thanks })) : null,
      fs.length ? el("button", { type: "button", class: "ghost", text: "Results of linked ads" }) : el("p", { class: "note", style: "margin:0", text: "No results from this form's ads in the selected period." }));
    card.querySelector("button")?.addEventListener("click", () => openDrill({ title: String(val(r, F.fName) || "Form"), sub: "Ads linked to the form", facts: fs, group: "ad", sortKey: "lfo" }));
    return card;
  }));
}

/* ---------- CREATIVE ---------- */
function renderBreakdown(facts) {
  const dim = state.bdDim, k = state.bdMetric, def = M[k];
  let rows = group(facts, dim);
  const rate = !def.add;
  if (rate) rows = rows.filter(r => r.m.imp >= MIN_IMP);
  rows = rows.filter(r => r.m[k] != null && (rate || r.m[k] > 0));
  rows.sort((a, b) => def.dir === "down" ? a.m[k] - b.m[k] : b.m[k] - a.m[k]);
  if (dim === "day" || dim === "month") rows.sort((a, b) => a.key.localeCompare(b.key));
  const max = Math.max(0, ...rows.map(r => r.m[k])) || 1;
  $("#bd-note").textContent = `${rows.length} × ${GROUPS[dim].label.toLowerCase()} by ${def.label.toLowerCase()}` + (def.dir === "down" ? " (lowest first)" : "") + (rate ? ` · only groups with ${MIN_IMP}+ impressions` : "") + " · click a bar for the detail";
  const box = $("#chart-bd");
  if (!rows.length) { box.replaceChildren(empty("No data for this selection.")); return; }
  box.replaceChildren(...rows.map(r => {
    const row = el("div", { class: "brow", tabindex: "0", role: "button" },
      el("div", { class: "bl", title: r.name }, r.name, r.sub ? el("small", { text: r.sub }) : null),
      el("div", { class: "bt" }, el("i", { style: `width:${Math.max(.5, r.m[k] / max * 100)}%` })),
      el("div", { class: "bv", text: def.f(r.m[k]) }));
    hover(row, r.name, [[null, def.label, def.f(r.m[k])], [null, "Spend", fTRY(r.m.spend)], [null, "Site clicks", fInt(r.m.lpc)], [null, "Form opens", fInt(r.m.lfo)]], "Click for the detail");
    onActivate(row, () => { hideTip(); openDrill({ title: r.name, sub: GROUPS[dim].label, facts: r.facts, group: GROUPS[dim].next, sortKey: def.add ? k : "spend" }); });
    return row;
  }));
}
function renderScatter(facts) {
  const box = $("#chart-scatter");
  const ads = group(facts, "ad").filter(r => r.m.imp >= MIN_IMP && r.m.ctr != null && r.m.lpc >= 2).sort((a, b) => b.m.spend - a.m.spend);
  $("#sc-note").textContent = `${ads.length} ads with ${MIN_IMP}+ impressions and 2+ site clicks`;
  if (!ads.length) { box.replaceChildren(empty("No ads with enough site clicks in this selection.")); return; }
  const W = Math.max(320, box.clientWidth || 600), H = 300, m = { t: 30, r: 20, b: 38, l: 56 };
  const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Ads by CTR and cost per site click" });
  const xMax = niceMax(Math.max(...ads.map(a => a.m.ctr))), yMax = niceMax(Math.max(...ads.map(a => a.m.cpsc)));
  const sMax = Math.max(...ads.map(a => a.m.spend)) || 1;
  const x = v => m.l + (W - m.l - m.r) * v / xMax, y = v => m.t + (H - m.t - m.b) * (1 - v / yMax);
  yAxis(svg, W, H, m, yMax, shortNum);
  for (let i = 0; i <= 4; i++) svg.append(svText(x(xMax * i / 4), H - m.b + 16, nf1.format(xMax * i / 4) + "%", { "text-anchor": "middle" }));
  svg.append(svText(W - m.r, H - 4, "CTR →", { "text-anchor": "end" }), svText(m.l - 50, 11, "↑ Cost per site click (TRY)", {}));
  const med = arr => { const s = [...arr].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
  const mx = x(med(ads.map(a => a.m.ctr))), my = y(med(ads.map(a => a.m.cpsc)));
  svg.append(sv("line", { x1: mx, x2: mx, y1: m.t, y2: H - m.b, stroke: "var(--muted-bar)", "stroke-dasharray": "3 4" }), sv("line", { x1: m.l, x2: W - m.r, y1: my, y2: my, stroke: "var(--muted-bar)", "stroke-dasharray": "3 4" }));
  for (const a of ads) {
    const r = 5 + Math.sqrt(a.m.spend / sMax) * 13, f = a.sample;
    const c = sv("circle", { class: "dot", cx: x(a.m.ctr), cy: y(a.m.cpsc), r, fill: DEST_C[f.dest], "fill-opacity": .8, tabindex: "0", role: "button", "aria-label": `${a.name}: CTR ${fPct(a.m.ctr)}, ${fTRY(a.m.cpsc)} per site click` });
    hover(c, a.name, [[DEST_C[f.dest], DEST_SHORT[f.dest] + (f.lang !== "?" ? " · " + f.lang : "") + " · " + f.format, ""], [null, "Spend", fTRY(a.m.spend)], [null, "CTR", fPct(a.m.ctr)], [null, "Site clicks", fInt(a.m.lpc)], [null, "Cost / site click", fTRY(a.m.cpsc)], [null, "Web conversions", fInt(a.m.conv)]], "Click for daily detail");
    onActivate(c, () => { hideTip(); openDrill({ title: a.name, sub: a.sub, facts: a.facts, group: "day" }); });
    svg.append(c);
  }
  const present = DEST_ORDER.filter(d => ads.some(a => a.sample.dest === d));
  box.replaceChildren(svg, present.length > 1 ? el("div", { class: "legend" }, ...present.map(d => el("span", { style: `--c:${DEST_C[d]}`, text: DEST_SHORT[d] }))) : "");
}
const EX_GROUPS = ["camp", "adSet", "ad", "page", "format", "lang", "dest", "day"];
let lastExplorerRows = [], lastExplorerCols = [];
function renderExplorer(facts) {
  const g = state.ex.group;
  $("#ex-group").replaceChildren(...EX_GROUPS.map(x => {
    const b = el("button", { type: "button", role: "radio", "aria-checked": String(x === g), text: GROUPS[x].label });
    b.addEventListener("click", () => { state.ex.group = x; if (x === "day") Object.assign(state.ex, { sort: "name", dir: -1 }); renderExplorer(currentFacts()); });
    return b;
  }));
  const cols = columnsFor(g);
  lastExplorerCols = cols;
  lastExplorerRows = dataTable($("#ex-table"), {
    rows: group(facts, g), cols, sort: { key: state.ex.sort, dir: state.ex.dir }, total: sum(facts),
    onSort: s => { state.ex.sort = s.key; state.ex.dir = s.dir; renderExplorer(currentFacts()); },
    onRow: r => openDrill({ title: r.name, sub: GROUPS[g].label, facts: r.facts, group: GROUPS[g].next }),
  });
}
function downloadCsv() {
  const cols = lastExplorerCols, esc = v => { const s = String(v ?? ""); return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const lines = [cols.map(c => esc(c.label)).join(",")];
  for (const r of lastExplorerRows) lines.push(cols.map(c => c.key === "name" ? esc(r.name) : c.key === "status" ? esc(c.get(r)) : esc(r.m[c.key] == null ? "" : Math.round(r.m[c.key] * 100) / 100)).join(","));
  const url = URL.createObjectURL(new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" }));
  const a = el("a", { href: url, download: `linkedin-ads-${state.ex.group}-${todayTR()}.csv` });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- PERIODS ---------- */
const PER_METRICS = ["spend", "imp", "clk", "ctr", "cpc", "lpc", "cpsc", "lfo", "leads", "formRate", "conv", "cpr"];
function renderPeriods() {
  const facts = state.facts.filter(f => inScope(f));
  const keyOf = state.gran === "quarter" ? f => quarterOf(f.month) : f => f.month;
  const nameOf = state.gran === "quarter" ? k => k : monthName;
  const map = new Map();
  for (const f of facts) { const k = keyOf(f); if (!map.has(k)) map.set(k, []); map.get(k).push(f); }
  const rows = [...map].map(([k, fs]) => ({ key: k, name: nameOf(k), facts: fs, m: sum(fs) })).sort((a, b) => a.key.localeCompare(b.key));
  const w = windowOf(state.days), curKey = keyOf({ month: w.end.slice(0, 7) });
  // chart: one metric, one axis
  const k = state.perMetric, def = M[k], box = $("#chart-periods");
  if (!rows.length) { box.replaceChildren(empty("No data.")); $("#periods-table").replaceChildren(); return; }
  const sel = el("select", { "aria-label": "Chart metric" }, ...PER_METRICS.map(x => el("option", { value: x, text: M[x].label })));
  sel.value = k; sel.addEventListener("change", e => { state.perMetric = e.target.value; renderPeriods(); });
  const W = Math.max(320, box.clientWidth || 900), H = 240, mg = { t: 12, r: 10, b: 30, l: 56 };
  const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": def.label + " by period" });
  const vals = rows.map(r => r.m.imp >= 1000 || def.add ? r.m[k] : null);
  const max = niceMax(Math.max(0, ...vals.filter(v => v != null)));
  yAxis(svg, W, H, mg, max, axisFmt(def));
  const n = rows.length, step = (W - mg.l - mg.r) / n, bw = Math.max(4, Math.min(34, step * .62));
  const y = v => mg.t + (H - mg.t - mg.b) * (1 - v / max);
  const every = Math.max(1, Math.ceil(n / Math.floor((W - mg.l - mg.r) / 70)));
  rows.forEach((r, i) => {
    const cx = mg.l + step * i + step / 2, v = vals[i];
    const g = sv("g");
    const hit = sv("rect", { class: "hit", x: mg.l + step * i, y: mg.t, width: step, height: H - mg.t - mg.b, tabindex: "0", role: "button", "aria-label": `${r.name}: ${def.f(v)}` });
    g.append(hit, sv("rect", { class: "hl", x: mg.l + step * i + 1, y: mg.t, width: step - 2, height: H - mg.t - mg.b, rx: 4 }));
    if (v) g.append(sv("path", { d: topRounded(cx - bw / 2, y(v), bw, Math.max(1, y(0) - y(v)), 4), fill: r.key === curKey ? "var(--s1)" : "var(--muted-bar)" }));
    hover(hit, r.name, [[null, def.label, def.f(v)], [null, "Spend", fTRY(r.m.spend)], [null, "Site clicks", fInt(r.m.lpc)], [null, "Leads", fInt(r.m.leads)], [null, "Web conversions", fInt(r.m.conv)]], "Click for the period's campaigns");
    onActivate(hit, () => { hideTip(); openDrill({ title: r.name, sub: "Period", facts: r.facts, group: "camp" }); });
    svg.append(g);
    if (i % every === 0 || i === n - 1) svg.append(svText(cx, H - 10, state.gran === "quarter" ? r.key : fDay(r.key + "-01").split(" ")[1] + " " + r.key.slice(2, 4), { "text-anchor": "middle" }));
  });
  box.replaceChildren(el("div", { class: "pair", style: "margin-bottom:6px" }, el("span", { class: "flabel", text: "Chart" }), sel), svg,
    el("p", { class: "note", style: "margin-top:4px", text: (def.add ? "" : "Rates only for periods with 1,000+ impressions. ") + "The blue bar is the month or quarter in which the selected range ends." }));
  // best per column
  const eligible = rows.filter(r => r.m.imp >= 1000);
  const best = {};
  for (const x of PER_METRICS) {
    if (M[x].dir === "neutral" || x === "imp") continue;
    const cand = eligible.filter(r => r.m[x] != null && (M[x].dir === "down" || r.m[x] > 0));
    if (cand.length < 2) continue;
    best[x] = cand.reduce((b, r) => (M[x].dir === "up" ? r.m[x] > b.m[x] : r.m[x] < b.m[x]) ? r : b).key;
  }
  const cols = [{ key: "name", label: state.gran === "quarter" ? "Quarter" : "Month", get: r => r.key, cls: "name", cell: r => el("span", { class: "nm", text: r.name }) },
    ...PER_METRICS.map(x => ({ key: x, label: M[x].short || M[x].label, get: r => r.m[x], cell: r => M[x].f(r.m[x]) }))];
  state.perSort = state.perSort || { key: "name", dir: -1 };
  dataTable($("#periods-table"), { rows, cols, sort: state.perSort, total: sum(facts),
    onSort: s => { state.perSort = s; renderPeriods(); },
    onRow: r => openDrill({ title: r.name, sub: "Period", facts: r.facts, group: "camp" }),
    decorate: (tr, r) => { if (r.key === curKey) tr.classList.add("cur"); [...tr.children].forEach((td, i) => { const c = cols[i]; if (c && best[c.key] === r.key) { td.classList.add("best"); td.title = "Best period in this column"; } }); } });
}

/* ---------- ACTIONS ---------- */
function taskUrl(id) { return location.origin + "/app/apps/" + APP_ID + "/list/" + LISTS.tasks + "/record/" + encodeURIComponent(id); }
function renderTasks() {
  const tasks = state.tasks.map(r => ({ r, id: r._id, name: String(val(r, F.tName) || "Untitled task"), status: lab(val(r, F.tStatus)) || "To Do",
    prio: lab(val(r, F.tPriority)) || null, type: lab(val(r, F.tType)) || null, due: val(r, F.tDue) ? ymdTR(new Date(val(r, F.tDue))) : null,
    who: userName(val(r, F.tAssignee)), notes: txt(val(r, F.tNotes)) }));
  const open = tasks.filter(t => t.status !== "Done" && t.status !== "Cancelled");
  $("#task-count").textContent = open.length ? String(open.length) : "";
  for (const b of $("#task-scope").querySelectorAll("button")) b.setAttribute("aria-checked", String(b.dataset.v === state.taskScope));
  const cols = state.taskScope === "open" ? ["To Do", "In Progress", "Waiting Approval"] : TASK_STATUSES;
  if (!tasks.length) { $("#board").replaceChildren(empty("No tasks in the Tasks list.")); return; }
  const today = todayTR();
  $("#board").replaceChildren(...cols.map(s => {
    const list = tasks.filter(t => t.status === s).sort((a, b) => (PRIO_ORDER[a.prio] ?? 9) - (PRIO_ORDER[b.prio] ?? 9) || String(a.due || "9").localeCompare(String(b.due || "9")));
    return el("section", { class: "col", "aria-label": TASK_STATUS_TR[s] }, el("h3", {}, TASK_STATUS_TR[s] || s, el("span", { text: String(list.length) })),
      ...(list.length ? list.map(t => taskCard(t, today)) : [el("p", { class: "empty", style: "padding:4px", text: "No tasks." })]));
  }));
}
function taskCard(t, today) {
  const over = t.due && t.due < today && t.status !== "Done" && t.status !== "Cancelled";
  const sel = el("select", { "aria-label": "Status: " + t.name }, ...TASK_STATUSES.map(s => el("option", { value: s, text: TASK_STATUS_TR[s] })));
  sel.value = t.status;
  const card = el("article", { class: "task", style: `--pc:${PRIO_C[t.prio] || "var(--line)"}` },
    el("h4", { text: t.name }),
    el("div", { class: "meta2" }, t.prio ? el("span", { class: "prio " + t.prio, text: PRIO_TR[t.prio] || t.prio }) : null, t.type ? el("span", { class: "tag", text: TYPE_TR[t.type] || t.type }) : null,
      t.due ? el("span", { class: "due" + (over ? " over" : ""), text: (over ? "Overdue · " : "Due ") + fDay(t.due) }) : null, t.who ? el("span", { text: "· " + t.who }) : null),
    t.notes ? el("details", {}, el("summary", { text: "Evidence and recommendation" }), el("p", { text: t.notes })) : null,
    el("div", { class: "act" }, sel, el("a", { href: taskUrl(t.id), target: "_top", text: "Open in Workiom ↗" })));
  sel.addEventListener("change", async () => {
    const next = sel.value, prevStatus = t.status;
    card.classList.add("busy"); sel.disabled = true;
    try {
      await api(`/api/services/app/Data/UpdatePartial?listId=${LISTS.tasks}&id=${encodeURIComponent(t.id)}`, { [String(F.tStatus[0])]: next }, "PUT");
      const rec = state.tasks.find(x => x._id === t.id);
      if (rec) { const cur = val(rec, F.tStatus); const v = { ...(cur && typeof cur === "object" ? cur : {}), label: next }; if (rec[String(F.tStatus[0])] !== undefined) rec[String(F.tStatus[0])] = v; else rec[F.tStatus[1]] = v; }
      taskMsg(`“${t.name}” → ${TASK_STATUS_TR[next]}`);
      renderTasks();
    } catch (err) {
      if (err instanceof SessionExpired) return;
      sel.value = prevStatus; card.classList.remove("busy"); sel.disabled = false;
      taskMsg("Couldn't change the status: " + (err?.message || "unknown error"), true);
    }
  });
  return card;
}
let taskMsgTimer = null;
function taskMsg(text, err) {
  const m = $("#task-msg"); m.textContent = text; m.className = "inline-msg" + (err ? " err" : ""); m.hidden = false;
  clearTimeout(taskMsgTimer); taskMsgTimer = setTimeout(() => { m.hidden = true; }, err ? 8000 : 3500);
}

/* ---------- CHANGES ---------- */
function buildChanges(raw) {
  return raw.map(r => {
    const at = val(r, F.clModified) || val(r, F.clDetected);
    return { day: at ? ymdTR(new Date(at)) : null, at, level: lab(val(r, F.clLevel)) || "—", entity: String(val(r, F.clEntity) || "—"),
      field: String(val(r, F.clField) || ""), type: lab(val(r, F.clType)) || "", old: txt(val(r, F.clOld)).trim(), nw: txt(val(r, F.clNew)).trim(), by: String(val(r, F.clBy) || "") };
  }).filter(c => c.day).sort((a, b) => String(b.at).localeCompare(String(a.at)));
}
function changesIn(a, b) { return state.changes.filter(c => c.day >= a && c.day <= b); }
function renderChanges() {
  const levels = ["all", ...["Campaign", "Ad Set", "Ad", "Lead Form"].filter(l => state.changes.some(c => c.level === l))];
  $("#cl-level").replaceChildren(...levels.map(l => {
    const b = el("button", { type: "button", role: "radio", "aria-checked": String(l === state.clLevel), text: l === "all" ? "All" : LEVEL_TR[l] || l });
    b.addEventListener("click", () => { state.clLevel = l; renderChanges(); });
    return b;
  }));
  const w = windowOf(state.days);
  let list = changesIn(w.start, w.end).filter(c => state.clLevel === "all" || c.level === state.clLevel);
  const decisions = state.notes.filter(n => String(val(n, F.noteTitle) || "").startsWith("Decision ·") && val(n, F.noteDate))
    .map(n => ({ day: ymdTR(new Date(val(n, F.noteDate))), at: val(n, F.noteDate), decision: true, entity: String(val(n, F.noteTitle)).replace(/^Decision ·\s*\d{4}-\d{2}-\d{2}\s*·\s*/, ""), why: txt(val(n, F.actionTaken)), next: txt(val(n, F.nextTest)) }))
    .filter(d => d.day >= w.start && d.day <= w.end);
  if (state.clLevel === "all") list = [...decisions, ...list].sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const box = $("#timeline");
  if (!list.length) { box.replaceChildren(empty(`No changes recorded for ${rangeLabel(w)}. Pick a longer range.`)); return; }
  const more = list.length > 300; list = list.slice(0, 300);
  const byDay = new Map(); for (const c of list) { if (!byDay.has(c.day)) byDay.set(c.day, []); byDay.get(c.day).push(c); }
  box.replaceChildren(...[...byDay].map(([d, cs]) => el("div", { class: "tday" }, el("h3", { text: fDayLong(d) }),
    el("ul", {}, ...cs.map(c => c.decision ? el("li", { class: "decision" }, el("span", { class: "ent" }, el("span", { class: "tag", style: "margin-right:6px", text: "Decision" }), c.entity), c.why ? el("span", { class: "chg", text: c.why }) : null, c.next ? el("span", { class: "by", text: c.next.replace(/^- /gm, "• ") }) : null) : el("li", {},
      el("span", { class: "ent" }, el("span", { class: "tag", style: "margin-right:6px", text: LEVEL_TR[c.level] || c.level }), c.entity),
      el("span", { class: "chg" }, c.type === "Created" && c.field === "(record)" ? "Created" : c.field || c.type,
        c.field !== "(record)" && (c.old || c.nw) ? el("span", {}, ": ", c.old ? el("s", { text: c.old.slice(0, 80) }) : "—", " → ", (c.nw || "—").slice(0, 80)) : null),
      c.by ? el("span", { class: "by", text: c.by }) : null))))),
    more ? empty("Showing the first 300 changes.") : "");
}

/* ---------- FIX LIST: weakest running ads, with Pause ---------- */
const PAUSE_PREFIX = "[Pause suggestion] ";
// A pause suggestion is a task for the person who manages the ads; nothing is changed on LinkedIn from here.
const PAUSE_ASSIGNEE = { email: "ousanyil@gmail.com", name: "Oğuzhan Yılmaz" };
const RUNNING = s => !/^(Paused|Rejected|Draft|Archived)$/.test(s || "");
function pauseRequests() {
  return state.tasks.filter(r => String(val(r, F.tName) || "").startsWith(PAUSE_PREFIX)).map(r => ({
    r, id: r._id, ads: links(val(r, F.tAd)).map(x => x.id), status: lab(val(r, F.tStatus)) || "To Do", notes: txt(val(r, F.tNotes)),
    name: String(val(r, F.tName)).slice(PAUSE_PREFIX.length), created: val(r, F.tCreated) || null, by: userName(val(r, F.tCreator)),
  })).sort((a, b) => String(b.created || "").localeCompare(String(a.created || "")));
}
function pauseStateFor(adId) {
  const req = pauseRequests().find(p => p.ads.includes(adId));
  if (!req) return null;
  const last = req.notes.split(/\n/).filter(Boolean).pop() || "";
  void last;
  if (req.status === "Done") return { cls: "done", text: "Suggestion handled", req };
  if (req.status === "Cancelled") return { cls: "fail", text: "Suggestion declined", req };
  return { cls: "pending", text: "Pause suggested · task open for " + PAUSE_ASSIGNEE.name.split(" ")[0], req };
}
function isAdmin() {
  if (!state.me?.email) return false;
  return state.admins.some(a => a.active && a.email.toLowerCase() === state.me.email.toLowerCase());
}
function adminLockReason() { return null; }   // anyone who can open the app may suggest a pause
function fixModel(facts) {
  const running = facts.filter(f => RUNNING(f.status) && RUNNING(f.adSetStatus));
  const acc = sum(running), accWeb = sum(running.filter(f => f.dest !== "lead")), accLead = sum(running.filter(f => f.dest === "lead"));
  const accCpo = accLead.lfo ? accLead.spend / accLead.lfo : null;
  const rows = group(running, "ad").filter(r => r.m.spend >= 100 || r.m.imp >= 1000).map(r => {
    const f = r.sample, m = r.m, why = [];
    let bad = 0, warn = 0;
    const flag = (sev, text) => { why.push([sev, text]); if (sev === "b") bad++; else if (sev === "w") warn++; };
    if (!m.clk && m.spend >= 100) flag("b", `0 clicks for ${fTRY(m.spend)}`);
    else if (acc.ctr && m.ctr != null && m.imp >= 300) {
      if (m.ctr < acc.ctr * .5) flag("b", `CTR ${fPct(m.ctr)} vs ${fPct(acc.ctr)} account`);
      else if (m.ctr < acc.ctr * .75) flag("w", `CTR ${fPct(m.ctr)} vs ${fPct(acc.ctr)} account`);
    }
    if (f.dest === "lead") {
      const cpo = m.lfo ? m.spend / m.lfo : null;
      if (!m.lfo && m.spend >= 150) flag("b", `0 form opens for ${fTRY(m.spend)}`);
      else if (accCpo && cpo > accCpo * 2) flag("b", `${fTRY(cpo)} per form open vs ${fTRY(accCpo)}`);
      else if (accCpo && cpo > accCpo * 1.5) flag("w", `${fTRY(cpo)} per form open vs ${fTRY(accCpo)}`);
      if (m.lfo >= 15 && !m.leads) flag("i", `${fInt(m.lfo)} form opens, 0 leads (form issue, not the ad)`);
    } else {
      if (!m.lpc && m.spend >= 150) flag("b", `0 site clicks for ${fTRY(m.spend)}`);
      else if (accWeb.cpsc && m.cpsc > accWeb.cpsc * 2) flag("b", `${fTRY(m.cpsc)} per site click vs ${fTRY(accWeb.cpsc)}`);
      else if (accWeb.cpsc && m.cpsc > accWeb.cpsc * 1.5) flag("w", `${fTRY(m.cpsc)} per site click vs ${fTRY(accWeb.cpsc)}`);
      if (m.lpc >= 30 && !m.conv) flag("i", `${fInt(m.lpc)} site clicks, 0 conversions (page issue, not the ad)`);
    }
    const sev = bad >= 2 ? 3 : bad ? 2 : warn ? 1 : 0;
    return { ...r, why, sev, waste: m.spend * (1 + bad + warn * .4), first: r.facts.reduce((a, x) => x.day < a ? x.day : a, "9999") };
  }).sort((a, b) => b.sev - a.sev || b.waste - a.waste);
  return { rows, acc, accWeb, accLead, accCpo, running };
}
function fixMetric(label, value, note, cls) { return el("div", { class: cls || null }, el("span", { text: label }), el("b", { text: value }), note ? el("small", { text: note }) : null); }
function renderFix(facts, days) {
  const model = fixModel(facts);
  const flagged = model.rows.filter(r => r.sev > 0);
  const list = state.fixScope === "flag" ? flagged : model.rows;
  $("#fix-count").textContent = flagged.filter(r => !pauseStateFor(r.key)).length ? String(flagged.filter(r => !pauseStateFor(r.key)).length) : "";
  for (const b of $("#fix-scope").querySelectorAll("button")) b.setAttribute("aria-checked", String(b.dataset.v === state.fixScope));
  const wasted = flagged.reduce((s, r) => s + r.m.spend, 0);
  $("#fix-summary").replaceChildren(
    el("div", { class: flagged.length ? "bad" : null }, el("span", { text: "Flagged ads" }), el("b", { text: fInt(flagged.length) }), el("small", { text: `of ${fInt(model.rows.length)} running ads with enough data` })),
    el("div", { class: flagged.length ? "bad" : null }, el("span", { text: "Spend on flagged ads" }), el("b", { text: fTRY(wasted) }), el("small", { text: model.acc.spend ? `${fPct(wasted / model.acc.spend * 100)} of running ads' spend` : "" })),
    el("div", {}, el("span", { text: "Account CTR" }), el("b", { text: fPct(model.acc.ctr) }), el("small", { text: "running ads, the CTR yardstick" })),
    el("div", {}, el("span", { text: "Cost per site click" }), el("b", { text: fTRY(model.accWeb.cpsc) }), el("small", { text: "website ads, the yardstick" })),
    el("div", {}, el("span", { text: "Cost per form open" }), el("b", { text: fTRY(model.accCpo) }), el("small", { text: "lead form ads, the yardstick" })));
  const lock = adminLockReason();
  if (!list.length) { $("#fixlist").replaceChildren(empty(state.fixScope === "flag" ? "No running ad is clearly below the account in this range." : "No running ads with enough data in this range.")); }
  else $("#fixlist").replaceChildren(...list.slice(0, 40).map((r, i) => fixCard(r, i, model, days, lock)));
  renderPauseLog();
}
function fixCard(r, i, model, days, lock) {
  const f = r.sample, m = r.m, ad = state.adById.get(r.key);
  const isLead = f.dest === "lead";
  const cpo = isLead ? (m.lfo ? m.spend / m.lfo : null) : m.cpsc;
  const ref = isLead ? model.accCpo : model.accWeb.cpsc;
  const ctrCls = model.acc.ctr && m.ctr != null ? (m.ctr < model.acc.ctr * .5 ? "bad" : m.ctr >= model.acc.ctr ? "good" : null) : null;
  const cpoCls = ref && cpo != null ? (cpo > ref * 2 ? "bad" : cpo <= ref ? "good" : null) : (m.spend >= 150 ? "bad" : null);
  const ps = pauseStateFor(r.key);
  let action;
  if (ps) action = el("span", { class: "qstate " + ps.cls, text: ps.text, title: ps.req.notes });
  else if (lock) action = el("div", { class: "lock" }, el("button", { type: "button", class: "danger", disabled: "", text: "Suggest pause" }), el("div", { text: lock }));
  else { action = el("button", { type: "button", class: "danger", text: "Suggest pause" }); action.addEventListener("click", () => openConfirm(r, model)); }
  const card = el("article", { class: "fixcard sev" + r.sev },
    el("div", { class: "rank" }, el("div", {}, String(i + 1), el("small", { text: r.sev === 3 ? "HIGH" : r.sev === 2 ? "MED" : r.sev === 1 ? "LOW" : "OK" }))),
    el("div", {},
      el("h3", { text: r.name }),
      el("div", { class: "where" },
        el("span", {}, "Ad set ", el("b", { text: f.adSetName })),
        el("span", {}, "Campaign ", el("b", { text: f.campName })),
        el("span", { text: [DEST_SHORT[f.dest], f.format, f.lang !== "?" ? f.lang : null, `live in data since ${fDay(r.first)}`].filter(Boolean).join(" · ") }),
        f.page && f.page !== "(no page)" ? el("span", { text: "→ " + f.page }) : null),
      r.why.length ? el("div", { class: "why" }, ...r.why.map(([s, t]) => el("span", { class: s === "w" ? "w" : s === "i" ? "i" : null, text: t }))) : null),
    el("div", { class: "fmetrics" },
      fixMetric("Spend", fTRY(m.spend)),
      fixMetric("Impressions", fInt(m.imp)),
      fixMetric("CTR", fPct(m.ctr), "acct " + fPct(model.acc.ctr), ctrCls),
      fixMetric("Clicks", fInt(m.clk), "CPC " + fTRY(m.cpc), !m.clk ? "bad" : null),
      isLead ? fixMetric("Form opens", fInt(m.lfo), null, !m.lfo && m.spend >= 150 ? "bad" : null) : fixMetric("Site clicks", fInt(m.lpc), null, !m.lpc && m.spend >= 150 ? "bad" : null),
      fixMetric(isLead ? "Cost / open" : "Cost / site click", fTRY(cpo), "acct " + fTRY(ref), cpoCls),
      isLead ? fixMetric("Leads", fInt(m.leads), m.lfo ? "compl. " + fPct(m.formRate) : null) : fixMetric("Conversions", fInt(m.conv), m.lpc ? "rate " + fPct(m.siteConv) : null)),
    el("div", { class: "act" }, days ? sparkSvg(daySeries(r.facts, days, "clk"), "var(--s1)") : null, action,
      el("button", { type: "button", class: "linkbtn", text: "Daily detail" })));
  card.querySelector(".act .linkbtn").addEventListener("click", () => openDrill({ title: r.name, sub: f.adSetName + " · " + f.campName, facts: r.facts, group: "day" }));
  void ad;
  return card;
}
let confirmTarget = null;
function openConfirm(r, model) {
  confirmTarget = r;
  const f = r.sample, m = r.m;
  $("#confirm-err").hidden = true;
  $("#confirm-ok").disabled = false; $("#confirm-ok").textContent = "Create task";
  $("#confirm-body").replaceChildren(
    el("div", { class: "confirm-ad" }, el("b", { text: r.name }), el("span", { text: `${f.adSetName} · ${f.campName}` }),
      el("span", { text: `${rangeLabel(windowOf(state.days))}: ${fTRY(m.spend)} spent, ${fInt(m.clk)} clicks, CTR ${fPct(m.ctr)}` })),
    r.why.length ? el("div", { class: "why" }, ...r.why.map(([s, t]) => el("span", { class: s === "w" ? "w" : s === "i" ? "i" : null, text: t }))) : null,
    el("p", { class: "confirm-note", text: `This creates a task in the Tasks list, assigned to ${PAUSE_ASSIGNEE.name}, saying that you suggest pausing this ad, with the numbers above. Nothing changes on LinkedIn; ${PAUSE_ASSIGNEE.name.split(" ")[0]} decides and pauses it in Campaign Manager.` }));
  $("#confirm").showModal();
}
$("#confirm-cancel").addEventListener("click", () => $("#confirm").close());
$("#confirm-form").addEventListener("submit", async ev => {
  ev.preventDefault();
  const r = confirmTarget; if (!r) return;
  const btn = $("#confirm-ok"); btn.disabled = true; btn.textContent = "Creating…";
  const f = r.sample, m = r.m, ad = state.adById.get(r.key);
  const adLinkedIn = String(val(ad, F.adLinkedInId) || "");
  const w = windowOf(state.days);
  const who = state.me?.name || state.me?.email || "Someone";
  const notes = [
    `${who} suggested pausing this ad (from the Performance Ads dashboard). Please review it and pause it in Campaign Manager if you agree.`,
    `LinkedIn Ad ID: ${adLinkedIn || "unknown"}`,
    `Ad set: ${f.adSetName}`, `Campaign: ${f.campName}`,
    `Range ${w.start} – ${w.end}: spend ${fTRY(m.spend)}, impressions ${fInt(m.imp)}, clicks ${fInt(m.clk)}, CTR ${fPct(m.ctr)}, site clicks ${fInt(m.lpc)}, form opens ${fInt(m.lfo)}, conversions ${fInt(m.conv)}, leads ${fInt(m.leads)}.`,
    r.why.length ? "Why: " + r.why.map(x => x[1]).join("; ") + "." : "",
    `Suggested by ${state.me?.name || "?"} <${state.me?.email || "?"}> at ${new Date().toISOString()}.`,
  ].filter(Boolean).join("\n");
  const payload = { [String(F.tName[0])]: PAUSE_PREFIX + r.name, [String(F.tStatus[0])]: "To Do", [String(F.tType[0])]: "Optimization",
    [String(F.tPriority[0])]: "High", [String(F.tAd[0])]: [r.key], [String(F.tNotes[0])]: notes, [String(F.tAssignee[0])]: PAUSE_ASSIGNEE.email };
  if (state.me?.email && state.me.email.toLowerCase() !== PAUSE_ASSIGNEE.email) payload[String(F.tWatchers[0])] = [state.me.email];
  try {
    await api(`/api/services/app/Data/Create?listId=${LISTS.tasks}`, payload);
    $("#confirm").close();
    state.tasks = await fetchAll(LISTS.tasks, 200);
    fixMsg(`Task created for ${PAUSE_ASSIGNEE.name}: pause suggestion for “${r.name}”.`);
    render();
  } catch (err) {
    if (err instanceof SessionExpired) return;
    $("#confirm-err").textContent = "Couldn't create the task: " + (err?.message || "unknown error");
    $("#confirm-err").hidden = false; btn.disabled = false; btn.textContent = "Create task";
  }
});
let fixMsgTimer = null;
function fixMsg(text, err) {
  const m = $("#fix-msg"); m.textContent = text; m.className = "inline-msg" + (err ? " err" : ""); m.hidden = false;
  clearTimeout(fixMsgTimer); fixMsgTimer = setTimeout(() => { m.hidden = true; }, 6000);
}
function renderPauseLog() {
  const reqs = pauseRequests();
  if (!reqs.length) { $("#pause-log").replaceChildren(empty("No pause suggestions yet.")); return; }
  const tr = p => {
    const st = p.status === "Done" ? ["done", "Done"] : p.status === "Cancelled" ? ["fail", "Cancelled"] : ["pending", "Open"];
    const last = p.notes.split(/\n/).filter(Boolean).pop() || "";
    return el("tr", {}, el("td", {}, el("b", { text: p.name })), el("td", { text: p.by || "—" }), el("td", { text: p.created ? fDateTime(p.created) : "—" }),
      el("td", {}, el("span", { class: "qstate " + st[0], text: st[1] })), el("td", { text: p.status === "To Do" ? "Open · assigned to " + PAUSE_ASSIGNEE.name : last }),
      el("td", {}, el("a", { href: taskUrl(p.id), target: "_top", text: "Open ↗" })));
  };
  $("#pause-log").replaceChildren(el("div", { class: "tablewrap" }, el("table", { class: "plog" },
    el("thead", {}, el("tr", {}, ...["Ad", "Suggested by", "When", "Status", "Note", ""].map(h => el("th", { text: h })))),
    el("tbody", {}, ...reqs.slice(0, 30).map(tr)))));
}

/* ---------- Render ---------- */
function render() {
  syncControls();
  renderMeta();
  if (!state.loaded) return;
  const w = windowOf(state.days);
  const facts = factsIn(w.start, w.end), prev = w.all ? null : factsIn(w.pStart, w.pEnd);
  const days = daysOf(w);
  renderTasks();
  if (state.tab !== "fix") { const fm = fixModel(facts); const n = fm.rows.filter(r => r.sev > 0 && !pauseStateFor(r.key)).length; $("#fix-count").textContent = n ? String(n) : ""; }
  switch (state.tab) {
    case "overview": { const model = scoreModel(facts, prev, w); renderHero(model, facts, prev, w); renderScorecards(model, days.length > 120 ? null : days); renderFunnel(facts); renderSignals(facts, prev, w); renderTrend(facts, days); renderInsight(); break; }
    case "fix": renderFix(facts, days.length > 120 ? null : days); break;
    case "postclick": { const pr = renderPages(facts); renderLangMatrix(facts); renderUtm(facts); renderAudit(pr); break; }
    case "forms": renderForms(facts, prev, days.length > 120 ? null : days); break;
    case "creative": renderBreakdown(facts); renderScatter(facts); renderExplorer(facts); break;
    case "periods": renderPeriods(); break;
    case "actions": break;
    case "changes": renderChanges(); break;
  }
  if ($("#drill").open) renderDrill();
}
function setTab(t) { state.tab = t; writeUrl(); render(); window.scrollTo({ top: 0, behavior: "smooth" }); }

/* ---------- Load ---------- */
async function loadMe() {
  try {
    const headers = workiomHeaders(); if (!headers) return;
    const res = await fetch((await apiBase()).replace(/\/$/, "") + "/api/services/app/Session/GetCurrentLoginInformations", { headers });
    const j = await res.json().catch(() => null);
    const u = j?.result?.user;
    state.me = u ? { id: u.id, email: u.emailAddress || "", name: [u.name, u.surname].filter(Boolean).join(" ") || u.userName || "" } : null;
  } catch { state.me = null; }
}
async function loadAdmins() {
  state.adminsLoaded = false; state.admins = [];
  if (!LISTS.admins) return;
  try {
    const rows = await fetchAll(LISTS.admins, 200);
    state.admins = rows.map(r => { const u = Array.isArray(val(r, F.aUser)) ? val(r, F.aUser)[0] : val(r, F.aUser);
      return { name: String(val(r, F.aName) || userName(u) || ""), email: String(u?.emailAddress || u?.email || ""), active: lab(val(r, F.aStatus)) === "Active" }; });
    state.adminsLoaded = true;
  } catch (err) { if (err instanceof SessionExpired) throw err; state.adminsLoaded = false; }
}
async function load() {
  if (state.loading) return;
  if (!workiomHeaders()) { redirectToLogin(); return; }
  state.loading = true;
  const btn = $("#refresh"); btn.disabled = true; btn.querySelector("span").textContent = "Loading…";
  $("#banner").hidden = true;
  try {
    const [results, notes, campaigns, adSets, ads, imports, forms, tasks, changes] = await Promise.all([
      fetchAll(LISTS.results), fetchAll(LISTS.notes, 200), fetchAll(LISTS.campaigns, 200), fetchAll(LISTS.adSets, 200), fetchAll(LISTS.ads, 500),
      fetchAll(LISTS.imports, 200), fetchAll(LISTS.forms, 200), fetchAll(LISTS.tasks, 200), fetchAll(LISTS.changes, 500),
    ]);
    Object.assign(state, { results, notes, campaigns, adSets, ads, imports, forms, tasks, changes: buildChanges(changes), loaded: true,
      adById: new Map(ads.map(r => [r._id, r])), adSetById: new Map(adSets.map(r => [r._id, r])), campById: new Map(campaigns.map(r => [r._id, r])) });
    await loadMe();
    buildFacts();
    renderFilterOptions();
    render();
  } catch (err) {
    if (!(err instanceof SessionExpired)) showBanner("Couldn't load the data: " + (err?.message || "unknown error"), true);
  } finally {
    state.loading = false; btn.disabled = false; btn.querySelector("span").textContent = "Refresh";
  }
}

/* ---------- Wiring ---------- */
function changed() { writeUrl(); render(); }
for (const k of TREND_METRICS) $("#trend-metric").append(el("option", { value: k, text: M[k].label }));
for (const k of ["lpc", "cpsc", "spend", "clk", "ctr", "cpc", "conv", "lfo", "leads", "formRate", "engRate", "pgc", "cpm"]) $("#bd-metric").append(el("option", { value: k, text: M[k].label }));
for (const g of ["camp", "adSet", "ad", "page", "format", "lang", "dest", "ver", "month", "day"]) $("#bd-dim").append(el("option", { value: g, text: "By " + GROUPS[g].label.toLowerCase() }));
$("#trend-metric").value = state.trend; $("#bd-metric").value = state.bdMetric; $("#bd-dim").value = state.bdDim;
$("#trend-metric").addEventListener("change", e => { state.trend = e.target.value; if (state.loaded) renderTrend(currentFacts(), daysOf(windowOf(state.days))); });
$("#bd-metric").addEventListener("change", e => { state.bdMetric = e.target.value; if (state.loaded) renderBreakdown(currentFacts()); });
$("#bd-dim").addEventListener("change", e => { state.bdDim = e.target.value; if (state.loaded) renderBreakdown(currentFacts()); });
$("#range").addEventListener("click", ev => { const b = ev.target.closest("button[data-days]"); if (!b) return; state.days = Number(b.dataset.days); changed(); });
$("#tabs").addEventListener("click", ev => { const b = ev.target.closest("button[data-tab]"); if (b) setTab(b.dataset.tab); });
$("#tabs").addEventListener("keydown", ev => {
  if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
  const i = TABS.indexOf(state.tab), n = TABS[(i + (ev.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length];
  setTab(n); $(`#tabs [data-tab="${n}"]`).focus();
});
for (const g of document.querySelectorAll("[data-filter]")) g.addEventListener("click", ev => { const b = ev.target.closest("button[data-v]"); if (!b) return; state.f[g.dataset.filter] = b.dataset.v; changed(); });
$("#f-camp").addEventListener("change", e => { state.f.camp = e.target.value; changed(); });
$("#f-partner").addEventListener("change", e => { state.f.partner = e.target.checked; if (state.loaded) renderFilterOptions(); changed(); });
let qTimer = null;
$("#q").addEventListener("input", e => { clearTimeout(qTimer); qTimer = setTimeout(() => { state.f.q = e.target.value.trim(); changed(); }, 220); });
$("#reset").addEventListener("click", () => { state.f = { ...FILTER_DEFAULT }; if (state.loaded) renderFilterOptions(); changed(); });
$("#refresh").addEventListener("click", load);
$("#ex-csv").addEventListener("click", downloadCsv);
$("#per-gran").addEventListener("click", ev => { const b = ev.target.closest("button[data-v]"); if (!b) return; state.gran = b.dataset.v; for (const x of $("#per-gran").querySelectorAll("button")) x.setAttribute("aria-checked", String(x === b)); state.perSort = null; renderPeriods(); });
$("#fix-scope").addEventListener("click", ev => { const b = ev.target.closest("button[data-v]"); if (!b) return; state.fixScope = b.dataset.v; renderFix(currentFacts(), (d => d.length > 120 ? null : d)(daysOf(windowOf(state.days)))); });
$("#task-scope").addEventListener("click", ev => { const b = ev.target.closest("button[data-v]"); if (!b) return; state.taskScope = b.dataset.v; renderTasks(); });
let resizeTimer = null;
window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { if (state.loaded) render(); }, 150); });

readUrl();
syncControls();
load();

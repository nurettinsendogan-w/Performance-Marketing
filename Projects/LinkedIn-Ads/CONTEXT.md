# LinkedIn Ads — context

Everything a new session needs to continue. The detailed log before
2026-12-06 is in `linkedin-ads-mcp/HISTORY.md`; this file carries on from there.

## Current state (2026-12-09)

### Scope and reporting rules (owner's decisions)
- Data covers the **Workiom Türkiye** account only (514485766). The account
  user also has 514711580 and 512292684 ("Workiom"), which are not reported.
- **Partner Day** campaigns are excluded by default: 775910313, 778475483,
  775773953 (an event campaign, not lead generation). Pulse has an
  "Include Partner Day" toggle.
- Leads alone are not the yardstick: also judge site clicks, cost per site
  click, LinkedIn page clicks, follows, engagement rate and web conversions.
- 2026-12-04: the **LinkedIn Audience Network** was switched off on the Web
  carousel deliberately (its clicks were assumed to be low quality). This is the
  Dec 4 → 5 drop. Recorded as a Campaign Note "Decision · 2026-12-04 · …".
  Decisions are recorded as Campaign Notes titled `Decision · YYYY-MM-DD · …`;
  Pulse shows them on the Changes timeline.

### Daily sync (unchanged)
- Scheduled task "LinkedIn Ads daily sync (08:00 Istanbul)",
  `trig_01VNus8RCfne2ZUxmRm3qnJ9`, cron `0 5 * * *` UTC, environment
  `performance-ads-sync` (`env_01LvCe1KMafD14J9i7Cg6kHT`, renamed from `linkedin-ads-sync` on 2026-12-11). Created through the API,
  so it can't be edited from a chat session. Runbook: `linkedin-ads-mcp/sync/SYNC.md`.
- Writes "Daily analysis · <date>" in Campaign Notes and commits `sync/state`.

### Performance Ads dashboard (Workiom vibe app, formerly "LinkedIn Ads Pulse")
- Live at https://w.workiom.com/interface/performance-ads/ , interface id **`performance-ads`**
  (v1, published 2026-12-11; same code as the old v9 plus renamed titles). Source: `pulse/`
  (byte-identical). The old interface `linkedin-ads-pulse` ("Performance Ads (old link)") now
  serves a redirect (v10); its v9 is the last full dashboard there, kept for rollback.
  Interface ids can't be renamed in Workiom, hence the new interface.
- English UI; sidebar tabs: Overview, Fix list, Post-click, Lead forms,
  Creative & audience, Periods, Actions, Changes.
- **Overview:** health band with a ring per stage; metric scorecards, each judged
  against a baseline (the 90 days before the range; additive metrics scaled per
  day) and the best month (≥1,000 impressions). Verdict by ratio: ≥1.15 Strong,
  ≥0.9 On par, ≥0.7 Weak, else Poor; spend shows "Pacing". Stages: Reach, Interest,
  Website (non-lead ads), Lead form, Brand. Each card has a "What to do" line.
- **Fix list:** running ads only (ad and ad set not Paused/Rejected/Draft/Archived)
  with spend ≥100 TRY or ≥1,000 impressions. Bad flags: 0 clicks; CTR < 50% of the
  account; 0 form opens / site clicks with spend ≥150; cost per outcome > 2× the
  account. Warn: CTR < 75%; cost per outcome > 1.5×. Info (not counted): 0
  conversions or 0 leads despite volume (page/form issue, not the ad).
  Ranked by severity, then waste.
- **"Suggest pause"** (v9): creates a Tasks record `[Pause suggestion] <ad name>`,
  To Do, Optimization, **High**, Ad linked, assigned to **Oğuzhan Yılmaz**
  (ousanyil@gmail.com), the suggester added as watcher, notes with LinkedIn Ad ID,
  ad set, campaign, metrics and reasons. Nothing is changed on LinkedIn; anyone who
  can open the app may suggest. The row then shows the task's state.
- Pausing directly from the dashboard was **dropped by the owner on 2026-12-06**.
- Preview with sample data: https://claude.ai/artifact/CtDRtZDrMu3eR9f44ChbGW

### Workiom IDs ("Performance Ads" app `d68fd389-a278-4864-823d-0cce7d894b9f`, named "LinkedIn Ads" until 2026-12-11)
| List | ID |
|---|---|
| Performance Results | b093f78e-b6d3-4414-b163-61ad60831669 |
| Campaigns | 9d7778a1-b671-465f-ae80-8ab781bae9f1 |
| Ad Sets | a918b3d1-f80e-4d8a-b760-813809a2ae3e |
| Ads | 02976c24-a6aa-4444-9a8a-c08fc044a9fd |
| Lead Gen Forms | 4f7c8153-2cee-4d70-b91e-11d9361ba9a1 |
| Campaign Notes | c1dca2a3-a8f1-4bce-913c-a126aeda9955 |
| Tasks | b04f97b1-d4c1-404c-9801-9c23e6c2f4b6 |
| ChangeLog | c0ae20c4-fc4d-4c30-82d1-fde84b18cf62 |
| Performance Imports | ee08fcc4-db50-41d3-b474-50df0f1c0cdd |
| Performance Admins (no longer used) | 4f80f1ef-3d3b-4baf-90f3-0acd32c32a89 |

Tasks fields: Task Name 6021564, Status 6021565, Assignee 6021570 (user, write an
email), Due Date 6021571, Priority 6021572, Task Type 6021573, Notes 6021574,
Ad 6021567, İzleyiciler (watchers) 6021643, Creator 6021644, Creation Date 6021645.
Other field ids used by Pulse are in `pulse/app.js` (`F` map).

### Scheduled tasks
| Task | ID | State |
|---|---|---|
| Daily sync 08:00 Istanbul | trig_01VNus8RCfne2ZUxmRm3qnJ9 | active |
| Pulse pause requests (hourly) | trig_01GsL97aR94xCXBtgPcFm2yX | **disabled** 2026-12-06 (feature dropped) |
| Write tests, token diagnostic, check-ins | various | one-off, done |

### LinkedIn token (findings of 2026-12-06)
- Writes from the cloud environment get **HTTP 403**. Diagnostic: the token's
  LinkedIn user has role **ACCOUNT_BILLING_ADMIN** on all three accounts; that role
  can read but not edit campaigns or ads (inference from LinkedIn's role model).
  Writing needs Account Manager or Campaign Manager.
- The scripts use the environment variable `LINKEDIN_ACCESS_TOKEN` when it is set;
  it is set, and the daily sync works through it. Requests relying only on the
  environment's API credentials entry got **401**, so that entry is not working.
  Do not delete the variable until the API credentials entry is proven to work.
- The current token expires **around 2026-12-13** (per HISTORY.md).

## Open items
1. **Renew the LinkedIn token before ~2026-12-13**, in the place the sync actually
   reads (`LINKEDIN_ACCESS_TOKEN` in the environment) and the Mac keychain.
   Otherwise the daily sync stops with 401.
2. **Rotate the LinkedIn app's client secret.** The secret, a refresh token and an
   access token were uploaded into a chat on 2026-12-06.
3. Check the first real "Suggest pause" task: is it assigned to Oğuzhan? (The
   email format for the Assignee field is untested on live Workiom.)
4. Confirm Oğuzhan (Workiom Member) can create Tasks records from Pulse.
5. Look at Pulse with real data together (baseline period, Fix list thresholds).
6. Optional: automatic token refresh (client ID, secret and refresh token as
   environment secrets, refresh step in the sync).

## Log
### 2026-12-11
- Owner renamed the Workiom app "LinkedIn Ads" → **"Performance Ads"** and the cloud
  environment `linkedin-ads-sync` → **`performance-ads-sync`**, and the vibe app "LinkedIn Ads
  Pulse" → **"Performance Ads"**. The dashboard moved to a new interface `performance-ads`
  (in-page titles renamed); the old URL redirects. Workiom app and list IDs are unchanged, so the
  sync and Pulse keep working (both use IDs, not names).
### 2026-12-09
- Context moved to this repo (`performance-marketing`). Code stays in `linkedin-ads-mcp`.
### 2026-12-06
- Pulse v8: control-room redesign (sidebar, health band, scorecards with guidance,
  tapering funnel, Fix list with Pause, decision notes on the Changes timeline,
  landing-page bars split by ad language). 15 recommended actions created as Tasks
  assigned to Nurettin.
- Pause flow built (hourly task + `sync/pause-requests.mjs`, `sync/PAUSE.md`,
  Performance Admins list), write tests failed with 403 (see token findings).
  Owner dropped direct pausing; hourly task disabled.
- Pulse v9: "Suggest pause" creates a task for Oğuzhan instead.

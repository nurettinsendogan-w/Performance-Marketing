# Google Ads

Goal: the same shape as LinkedIn Ads (see `../../Playbook/ad-platform-to-workiom.md`):
Google Ads lists in the Workiom "Performance Ads" app (inference from the
rename; to confirm with the owner), a daily sync from the Google Ads API with an analysis
note, and a dashboard. No browser access is used; everything goes through the API.

## Setup checklist

Never paste a token or secret into the chat; enter them into the
cloud environment yourself.

### Owner
Google retired developer tokens on 2026-09-09: access levels now belong to the
Google Cloud project, and no manager (MCC) account or API Center is needed
(source: developers.google.com/google-ads/api/docs/api-policy, read 2026-12-11).

- [ ] **Google Cloud project** with an active billing account (free-trial or
      disabled billing can get access applications rejected; the API itself is free).
- [ ] **Enable the Google Ads API** in the project: this grants Test access
      (test accounts only).
- [ ] **Apply for Explorer access** at
      https://console.cloud.google.com/google/ads-apis/overview : automated review
      in most cases, up to 2,880 operations/day on real accounts, enough for a
      daily sync. Basic access (15,000/day) needs brand verification; only if needed.
- [ ] **OAuth client** (Desktop app), consent screen Internal, or External set to
      "In production" (in "Testing", refresh tokens expire after 7 days); scope
      `https://www.googleapis.com/auth/adwords`.
- [x] **Refresh token**: one-time local command, signed in with a Google user
      that can see the ad account.
- [ ] **Account IDs** (not secret): customer ID of each ad account to report, and
      which operation it belongs to (TR / KSA / SYR); each is reported separately.
- [x] **Cloud environment** `performance-ads-sync`: OAuth client ID + secret and
      refresh token entered as `GOOGLE_ADS_CLIENT_ID`, `GOOGLE_ADS_CLIENT_SECRET`,
      `GOOGLE_ADS_REFRESH_TOKEN` (2026-12-11);
      network access must allow `googleads.googleapis.com` and `oauth2.googleapis.com`.

### Claude
- [ ] Read-only connection test (list accessible customers, one GAQL query).
- [ ] Plan the Google Ads lists in "Performance Ads": lists, fields, IDs (owner creates the app
      and lists in Workiom; Claude writes records only).
- [ ] Sync code + `SYNC.md` runbook (code location to decide: a new repo, or a
      `sync/` folder here with the scheduled task created against this repo).
- [ ] Daily scheduled task, analysis note, dashboard.

## While API access is pending
Export from Google Ads (Reports › predefined or custom, daily, segmented by
campaign / ad group / ad, CSV) and upload it to the chat. That is enough to
design the Workiom app and write a first analysis; the API sync then fills the
same structure.

## Metrics to pull (first cut)
Per campaign / ad group / ad, per day: impressions, clicks, cost, CTR, average
CPC, conversions, conversion value, cost per conversion, search impression share
(campaign level), and for search campaigns the search terms report (weekly).

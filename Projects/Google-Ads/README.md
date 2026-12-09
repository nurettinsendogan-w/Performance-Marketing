# Google Ads

Goal: the same shape as LinkedIn Ads (see `../../Playbook/ad-platform-to-workiom.md`):
a Workiom "Google Ads" app, a daily sync from the Google Ads API with an analysis
note, and a dashboard. No browser access is used; everything goes through the API.

## Setup checklist

Never paste a token, secret or developer token into the chat; enter them into the
cloud environment yourself.

### Owner
- [ ] **Manager (MCC) account.** Create one if there is none, and link Workiom's
      Google Ads account(s) to it.
- [ ] **Developer token.** In the MCC: Admin › API Center. The first token only
      works with test accounts; apply for **Basic access** to read the real
      account (approval can take a few days, start early).
- [ ] **Google Cloud project.** Enable the **Google Ads API**; create an OAuth
      client (type: Desktop app). Consent screen: Internal if the Workspace allows it.
- [ ] **Account IDs** (not secret, may be written in chat or here):
  - customer ID of each ad account to report: `xxx-xxx-xxxx`
  - MCC ID (login-customer-id): `xxx-xxx-xxxx`
  - which operations they belong to (TR / KSA / SYR); each is reported separately
- [ ] **Refresh token.** Done together: Claude gives a one-time local command, the
      owner signs in with a Google user that can see the ad account, scope
      `https://www.googleapis.com/auth/adwords`.
- [ ] **Cloud environment.** Enter developer token, OAuth client ID + secret and
      refresh token into the environment; network access must allow
      `googleads.googleapis.com` and `oauth2.googleapis.com`.

### Claude
- [ ] Read-only connection test (list accessible customers, one GAQL query).
- [ ] Plan the Workiom "Google Ads" app: lists, fields, IDs (owner creates the app
      and lists in Workiom; Claude writes records only).
- [ ] Sync code + `SYNC.md` runbook (code location to decide: a new repo, or a
      `sync/` folder here with the scheduled task created against this repo).
- [ ] Daily scheduled task, analysis note, dashboard.

## While the developer token is pending
Export from Google Ads (Reports › predefined or custom, daily, segmented by
campaign / ad group / ad, CSV) and upload it to the chat. That is enough to
design the Workiom app and write a first analysis; the API sync then fills the
same structure.

## Metrics to pull (first cut)
Per campaign / ad group / ad, per day: impressions, clicks, cost, CTR, average
CPC, conversions, conversion value, cost per conversion, search impression share
(campaign level), and for search campaigns the search terms report (weekly).

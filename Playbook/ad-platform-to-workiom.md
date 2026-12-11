# Playbook — connecting an ad platform to Workiom

The shape that works for LinkedIn Ads; reuse it for Google Ads and others.

## 1. Workiom app
- One Workiom app, "Performance Ads", with lists per platform that mirror the platform's hierarchy
  (Accounts → Campaigns → Ad Sets/Ad Groups → Ads), plus:
  - **Performance Results:** one row per entity per day, keyed by a Result ID
    like `<level>-<platformId>-<YYYY-MM-DD>`, so re-runs update rows instead of
    duplicating them.
  - **Campaign Notes:** the daily analysis note and `Decision · YYYY-MM-DD · …` notes.
  - **ChangeLog:** one row per changed setting (old → new, when, who).
  - **Tasks:** actions and recommendations, with links to the ad or campaign.
- Every record carries the platform's own ID; match on it, never on names.

## 2. Daily sync
- A cloud scheduled task runs a runbook (`SYNC.md`) from the code repo: fetch
  the last 30 days plus today, plan creates and updates against what Workiom
  already has, write through the Workiom MCP, write the analysis note, and
  commit the sync state (ID map, entity snapshot) back to the repo.
- Safety: never resend a create batch; stop on a 401 and report an expired
  token; never delete records; on any other failure, stop and report.
- The analysis note uses only numbers the script printed, compares full days
  only, marks today as partial, and marks interpretations "(inference)".

## 3. Dashboard (Workiom vibe app)
- Built from ad-level daily rows so every view sums to the campaign totals.
- Each metric judged on its own against a baseline and the best month, with a
  "What to do" line; a list of the weakest running ads; drill-down from every
  number to the rows behind it.
- Actions from the dashboard create Workiom Tasks for a person; they do not
  change the ad platform.

## 4. Credentials
- The token lives in the cloud environment (and the owner's keychain for local
  use), never in chat, files or task text. Check which one the scripts actually
  read (an environment variable wins over the API credentials entry).
- Check the token's scopes **and** the user's role on the ad account before
  building anything that writes to the platform.
- Note the token's expiry date in the project's `CONTEXT.md`.

# Performance Marketing — working rules for Claude

Read `README.md` first, then the project folder you are working in
(`Projects/<name>/README.md` and `CONTEXT.md`).

## Language and reporting
- The owner (Nurettin, COO) writes in Turkish: reply and report in Turkish.
- Dashboards, Workiom field values, notes and repo docs are in English.
- Mark every interpretation that goes beyond the data as "(inference)".
- Numbers come from the data source only; say which source a number comes from.

## Credentials
- Never ask for a token, secret or API key in chat, and never write one into a
  file, commit, record, task prompt or scheduled-task text.
- Tokens live in the cloud environment's API credentials (or the OS keychain on
  the owner's Mac). If a credential lands in the chat by accident, do not use
  it; recommend rotating it.

## Cloud environment
- All scheduled tasks run in the environment **`performance-ads-sync`**
  (`env_01LvCe1KMafD14J9i7Cg6kHT`; named `linkedin-ads-sync` until 2026-12-11).
  It holds the LinkedIn token and the Google Ads OAuth values
  (`GOOGLE_ADS_CLIENT_ID`, `GOOGLE_ADS_CLIENT_SECRET`, `GOOGLE_ADS_REFRESH_TOKEN`)
  and, for structure builds, `WORKIOM_API_KEY` / `WORKIOM_BASE_URL`.
- This chat's own workspace cannot reach ad-platform APIs; anything that calls
  them runs as a scheduled task in that environment.

## Workiom
- The Workiom app for paid media is **"Performance Ads"**
  (`d68fd389-a278-4864-823d-0cce7d894b9f`; named "LinkedIn Ads" until 2026-12-11).
  Its dashboard is the vibe app **"Performance Ads"**, interface id `performance-ads`
  (https://w.workiom.com/interface/performance-ads/). The old interface
  `linkedin-ads-pulse` only redirects there; don't publish dashboard versions to it.
  Always refer to apps and lists by ID in code and runbooks, never by name.
- Read and write Workiom **records** only through the Workiom MCP connector.
- Workiom **structure** (lists, fields, views, forms, layouts, automations, reports) is
  built with `nurettinsendogan-w/workiom-builder` (spec → `validate_spec.py` →
  `dry_run.py` → `main.py build`). Specs and builder state live in
  `nurettinsendogan-w/workiom-builder-projects`, `projects/W-Performance-Ads/` (apps/, state/),
  which also keeps a full record of this work (README, MEMORY.md, context/). Live builds run as one-off scheduled tasks in `performance-ads-sync`,
  which holds `WORKIOM_API_KEY` (owner's decision, 2026-12-11); never in chat or files.
  The builder matches by name, only creates, and re-applies app icon/colour/description:
  keep those equal to the live app.
- Never delete Workiom records. Never resend a create batch; check what already
  exists first. Backfills write only into empty fields.
- Vibe apps: fetch the live files before editing, upload with `publish=false`,
  diff the uploaded version against local, then publish.

## Ad platforms
- Create new campaigns in DRAFT unless the owner explicitly asks to launch.
- Writes to an ad platform (pause, budget, status) need the owner's explicit OK.

## Repo
- Change things through a branch and PR; merge only with the owner's OK.
- Keep each project's `CONTEXT.md` current: update "Current state" and add a
  dated log entry when something meaningful changes.

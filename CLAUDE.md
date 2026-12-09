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

## Workiom
- Read and write Workiom only through the Workiom MCP connector.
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

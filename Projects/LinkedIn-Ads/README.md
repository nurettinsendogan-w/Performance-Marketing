# LinkedIn Ads

LinkedIn Ads for the **Workiom Türkiye** ad account (514485766), synced daily
into the Workiom "Performance Ads" app and shown in the **Performance Ads** dashboard (Workiom vibe app, interface id
`performance-ads`; until 2026-12-11 "LinkedIn Ads Pulse" at `linkedin-ads-pulse`).

| Part | Where it lives |
|---|---|
| MCP server + daily sync code | repo `nurettinsendogan-w/linkedin-ads-mcp` (`src/`, `sync/`) |
| Sync runbook | `linkedin-ads-mcp/sync/SYNC.md` |
| Detailed history up to 2026-12-06 | `linkedin-ads-mcp/HISTORY.md` |
| Workiom app | "Performance Ads" (`d68fd389-a278-4864-823d-0cce7d894b9f`; named "LinkedIn Ads" until 2026-12-11) |
| Dashboard (live) | https://w.workiom.com/interface/performance-ads/ (old `/interface/linkedin-ads-pulse/` redirects there) |
| Dashboard source | `pulse/` in this folder (matches live `performance-ads` v1) |
| State, IDs, decisions, open items | `CONTEXT.md` in this folder |

**Why the code is not in this repo:** the daily sync runs as a cloud scheduled
task that clones `linkedin-ads-mcp` and commits its sync state back there.
Moving the code would break that task (it was created through the API and can't
be edited from a chat session). Move it only together with a re-created
scheduled task.

# Performance Marketing — Workiom

Workiom's paid-media work in one place: one folder per channel or topic under
`Projects/`, plus a shared `Playbook/` of patterns that every channel reuses.
Owner: Nurettin Şendoğan.

```
Playbook/                     How we connect an ad platform to Workiom (reusable)
  ad-platform-to-workiom.md
Projects/
  LinkedIn-Ads/               Live: daily sync, Workiom app, Performance Ads dashboard
    README.md                 What it is, where the code runs, links
    CONTEXT.md                Full current state, IDs, decisions, open items
    pulse/                    Source of the "Performance Ads" dashboard (vibe app `linkedin-ads-pulse`, live version)
  Google-Ads/                 Next: not started
    README.md
```

**Starting a new Claude session:** read `CLAUDE.md`, then the `README.md` and
`CONTEXT.md` of the project you are working on. Add a dated entry to that
project's `CONTEXT.md` log whenever something meaningful changes.

A new topic gets its own folder under `Projects/` with the same three parts:
`README.md`, `CONTEXT.md` and any source it owns.

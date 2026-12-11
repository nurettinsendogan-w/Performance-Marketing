# Google Ads — context

## Current state (2026-12-11)
- API access works from the cloud environment `performance-ads-sync`
  (OAuth: `GOOGLE_ADS_CLIENT_ID`, `GOOGLE_ADS_CLIENT_SECRET`, `GOOGLE_ADS_REFRESH_TOKEN`;
  API v23; no developer token; production data readable).
- **Reported account: 362-943-7217 "Workiom"** (TRY, Europe/Istanbul).
- **Excluded for now: 413-569-3566 "Workiom (OLD)"** (owner's decision, 2026-12-11).
- 290-213-4866 returns `CUSTOMER_NOT_ENABLED`; not used.
- **The account serves several target countries.** The operation is taken from the
  campaign's **location targeting** (owner, 2026-12-11), not from its name:
  1. countries in the campaign's location criteria (city/region → its country);
     for Demand Gen, which can target at ad-group level, read the ad groups too;
  2. if no targeting is set: the country where the campaign actually delivered
     (`user_location_view`);
  3. otherwise "Unassigned". The name prefix (`TR_…`) is only a consistency check.
  Every report groups by operation and never sums across operations.
- Targeting check 2026-12-11 (Campaign Notes "Google Ads location targeting · 2026-12-11"):
  8 of 10 campaigns target Türkiye (country, presence only, no exclusions); the 2 Demand Gen
  campaigns have no campaign-level targeting; all delivery in the last 30 days was in Türkiye.
  No KSA / SYR / MENA campaigns exist in this account today.

## Open questions for the owner
1. Country → operation mapping (proposed: TR → TR, SA → KSA, SY → SYR, other Arab
   countries → MENA; multi-country campaigns → MENA unless they target only one).
2. Do the Google Ads lists go into the Workiom "Performance Ads" app, or a separate app?
3. Is TR_SRC_Brand paused on purpose?

## Log
### 2026-12-11
- Connection test passed (Campaign Notes "Google Ads connection test · 2026-12-11").
  Last 7 days on 362-943-7217: 26,564 impressions, 518 clicks, 15,754.73 TRY, 12 conversions
  across 7 delivering campaigns (source: Google Ads API).
- Owner: leave the OLD account out for now.
- Owner: the account is not TR-only; campaigns are split by target country in the
  campaign name.

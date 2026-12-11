# Google Ads — context

## Current state (2026-12-11)
- API access works from the cloud environment `performance-ads-sync`
  (OAuth: `GOOGLE_ADS_CLIENT_ID`, `GOOGLE_ADS_CLIENT_SECRET`, `GOOGLE_ADS_REFRESH_TOKEN`;
  API v23; no developer token; production data readable).
- **Reported account: 362-943-7217 "Workiom"** (TRY, Europe/Istanbul).
- **Excluded for now: 413-569-3566 "Workiom (OLD)"** (owner's decision, 2026-12-11).
- 290-213-4866 returns `CUSTOMER_NOT_ENABLED`; not used.
- **The account serves several target countries.** The operation/target country is
  the **campaign name prefix** (`TR_…` today; other prefixes to confirm). Every report
  and dashboard groups by this prefix and never sums across operations.

## Open questions for the owner
1. The full list of campaign name prefixes in use (TR_ seen; KSA_, SYR_, MENA_?).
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

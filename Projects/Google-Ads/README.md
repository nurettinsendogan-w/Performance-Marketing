# Google Ads

Not started. Plan: the same shape as LinkedIn Ads (see
`../../Playbook/ad-platform-to-workiom.md`): a Workiom "Google Ads" app, a daily
sync with an analysis note, and a dashboard.

Needed before building (enter them into the cloud environment's API credentials
yourself, never into the chat):
- Google Ads **developer token**
- an **OAuth client** (client ID + secret) and a refresh token with the
  `https://www.googleapis.com/auth/adwords` scope
- the **customer ID** of the account, plus the **login-customer-id** if access
  goes through a manager (MCC) account

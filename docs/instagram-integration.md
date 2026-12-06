# Instagram integration setup

The integration uses the existing Spring Boot API and the same PostgreSQL/Supabase database as Hyperniche. Instagram access tokens stay in the backend and are encrypted with AES-256-GCM. Supabase `anon` and `authenticated` roles have no direct access to integration tables; browser requests use the existing authenticated API.

## Meta setup

New Meta apps use Instagram API with Unified Login (Facebook Login for Business), not the legacy Instagram OAuth endpoint.

1. In the app dashboard open **Use cases → Manage messaging & content on Instagram → API setup with Unified login** and choose **Create new configuration**. Use the Instagram API template, General login, System-user access token, and Never expiration. Select the Instagram account asset and grant `instagram_basic` and `instagram_manage_insights` (plus other permissions only if needed).
2. Copy the configuration ID. Register `https://<backend-host>/api/v1/instagram/callback` as its redirect URL. For this deployment: `https://hyperniche-402u.onrender.com/api/v1/instagram/callback`.
3. Set `INSTAGRAM_APP_ID` and `INSTAGRAM_APP_SECRET` to the Meta app's credentials, and set `INSTAGRAM_LOGIN_CONFIG_ID` to the configuration ID. Also set `INSTAGRAM_REDIRECT_URI`, `FRONTEND_URL`, and `INSTAGRAM_TOKEN_ENCRYPTION_KEY` on the existing backend deployment. The encryption key must be base64 for exactly 32 random bytes; keep it stable and backed up because losing it makes stored tokens unreadable.
4. Redeploy the existing backend. In development mode, the Instagram account must be added as an app tester and the invitation accepted. For creators outside app roles, complete required App Review and advanced access before onboarding them.
5. Apply `database/migrations/V5__instagram_creator_integration.sql`, then `database/migrations/V6__instagram_creator_sharing.sql`, to the same Supabase PostgreSQL project Hyperniche already uses. Ensure the backend connects with its trusted database role, not the browser anon key.
6. Creators connect from **Profile → Instagram account**. Profile discovery, follower counts, account insights, audience demographics, and post/Reel performance each have separate opt-ins and default off. Disconnect deletes the stored token and synced history.

Instagram only returns fields/insights permitted for the connected professional account, granted scopes, API version, app access level, and account eligibility. Meta may return an empty result rather than zero when data is unavailable; some follower and demographic metrics have account-size thresholds. The dashboard preserves missing values as unavailable, rather than converting them to zero. Account insight requests omit `since` and `until`; Meta then returns the last 24 hours. The calculated engagement rate is the average likes plus comments across recently synced media divided by current followers, multiplied by 100. The aggregate 24-hour interaction count remains a separate metric; neither is presented as supplied by Meta.

## Scheduling and n8n

Spring's scheduled sync is enabled by `INSTAGRAM_SYNC_CRON` (default 03:15 UTC daily). For failure retries, import `automation/n8n/instagram-sync-retry.json` into the existing n8n instance, activate it, then set these n8n environment variables:

- `HYPERNICHE_API_URL`: backend origin, without `/api/v1`.
- `INSTAGRAM_WORKFLOW_SECRET`: same high-entropy secret as the backend environment variable.

Set the backend's `N8N_INSTAGRAM_RETRY_WEBHOOK_URL` to the n8n production webhook URL. The workflow waits one minute and calls the authenticated-by-secret backend retry endpoint; HTTP failures receive up to three retries. n8n never receives Instagram access tokens and cannot query Supabase directly.

To enable Meta webhooks, configure the same callback URL with the Meta app, set `INSTAGRAM_WEBHOOK_VERIFY_TOKEN`, subscribe only to supported Instagram fields, and provide Meta's app secret to validate `X-Hub-Signature-256`. Webhook events trigger a backend sync; the scheduled sync remains the recovery path for missed events.

## API endpoints

- `POST /api/v1/instagram/connect` — creator-only; returns the Meta authorization URL.
- `GET /api/v1/instagram/callback` — validates one-time OAuth state and stores the account/token server-side.
- `GET /api/v1/instagram/me` and `GET /api/v1/instagram/me/analytics` — creator's own connection and analytics.
- `POST /api/v1/instagram/me/sync` — creator-only manual refresh.
- `PATCH /api/v1/instagram/me/visibility` — updates discovery and the four separate analytics-sharing choices.
- `DELETE /api/v1/instagram/me` — removes the connection and cascades its token, analytics and media snapshots.
- `GET /api/v1/instagram/search?q=...` and `GET /api/v1/instagram/creators/{creatorId}` — show discoverable profile fields; each analytics group is filtered server-side by consent.
- `POST /api/v1/instagram/workflow-sync` — n8n-only using `X-Instagram-Workflow-Secret`.

## Verification and deployment

Build the frontend and run backend tests before deploying. Then deploy backend and frontend code, apply V5 and V6 to the existing database, configure Meta/n8n settings, and test with two creator accounts and one brand account. Confirm each creator's account remains isolated; test all consent toggles and their immediate removal from brand profile/search responses; confirm disconnect cascades the linked data. Live OAuth, webhook delivery, token revocation, and Meta App Review require configured Meta credentials and eligible test accounts.

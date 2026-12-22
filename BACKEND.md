# CYRUNE website backend

## Start locally

Use Node.js 24 or 26. Open a terminal in the website directory. The source project includes the built frontend in the release archive. For a fresh checkout, run `npm ci` and `npm run build` first.

```powershell
npm start
```

- Visit [the site](http://127.0.0.1:4174/), [book a demo](http://127.0.0.1:4174/#book-demo) or open [the owner inbox](http://127.0.0.1:4174/owner).
- With no custom environment, the first local run creates `../.cyrune-private/owner-password.txt` and `../.cyrune-private/cyrune.sqlite`. Keep this directory private, outside the website and version control. Use the password file to sign in. An explicit `OWNER_PASSWORD` takes precedence.
- Use the same address throughout a session. Owner sessions last eight hours. Signing out invalidates the session. Changing the server password and restarting invalidates old logins.
- Stop the terminal service with Ctrl+C. If the preview was launched in the background on Windows, identify the listener with `Get-NetTCPConnection -LocalPort 4174 -State Listen` and verify its process before stopping that preview.
- `npm run dev` and `npm run preview` also provide the API. Use a separate data directory and no live provider keys for development. Serving only the static files enables email drafts without reservations or owner access.

## What happens to a request

1. The visitor sends a demo, callback or enquiry with consent. A successful receipt means the database saved the request, activity and notification together. Repeating a submission with the same ID returns its existing receipt. The reference can be used to search the inbox.
2. The booking window includes today through day 90 in India. With no weekly schedule, the existing default offers half-hour starts from 10:00 through 19:00 every day. A pending request immediately reserves that start time. The owner can block and reopen available slots. Existing reservations cannot be blocked. Closing or cancelling a request releases its slot. Closed and cancelled decisions are final.
3. In the owner inbox, select a record to review the client's details, Cookie selection, history and delivery status. Contact the client using the email or phone link. Record the decision and private notes. Only the owner can download a confirmed calendar entry. Calendar downloads are individual ICS files. The server does not sync to an external calendar or send the client an invitation.
4. Reports show counts by day and status for the current month in India time. Pending requests older than 24 hours appear under follow-ups. Search and filters work across pages.
5. The Orbit assistant answers from the website FAQ. It returns plain text and one fixed action, mapped locally to booking, contact, the walkthrough or no link. Invalid responses and timeouts use local answers with a contact link. Orbit does not store questions or create leads. The public five-Cookie walkthrough uses example records, isolated from the owner inbox. Production messaging agents, billing, WhatsApp and external calendars are separate integrations.

### Hours and contact permission

To replace the default demo hours, supply an optional server variable named `DEMO_WEEKLY_HOURS`. It accepts a JSON string containing start times in India time, with lowercase weekday keys from `sun` to `sat`. The example below opens Monday and Tuesday only. Omitted days and empty arrays are closed. A start must be on the hour or half hour. Malformed schedules fail the health check. Confirm actual hours with the team before going live.

```json
{"mon":["09:00","09:30","14:00"],"tue":["10:30","11:00"]}
```

The server validates both availability and intake against the schedule. Existing holds remain visible to the owner after a schedule change. If live availability fails, a visitor may request a time by draft. A draft can only express a preference.

New records store the server timestamp and the contact wording version `website-contact-v1`. That version refers to the form checkbox “I agree to be contacted by CYRUNE about my request.” Preserve earlier consent evidence and increment the version when the wording changes.

After verifying a withdrawal request, use **Withdraw contact permission** on the matching owner record. The action records the withdrawal, closes that request, releases the slot and cancels its pending and failed jobs. It does not erase data, recall in-flight messages or suppress other records for the same person. Review related requests, provider copies, backups and downstream automations separately. Agree a retention and deletion process before launch.

## Enable owner email

The only destination for automatic website email is **info@cyrunecreative.com**. The sender is **website@cyrunecreative.com** and Reply-To uses the visitor's validated address. No visitor can change the recipient.

1. Verify the sender domain `cyrunecreative.com` in [Resend](https://resend.com/docs/api-reference/emails/send-email). Create a sending key restricted to this domain.
2. Store `RESEND_API_KEY` in a hosting secret or a local ignored `.env` file based on `.env.example`. Use server-only variables. Never include secrets in `VITE_` variables, chat or the archive.
3. Review pending requests first. Enabling sending processes the existing queue on startup and every minute. Keep staging data and real leads separate.
4. Restart the server. Check `/api/enquiries` for `"email":true`. This indicates key presence only. With permission, submit one test request, verify its reference in the owner inbox, confirm actual receipt at the destination and check Reply-To.
5. A confirmed booking made more than 30 minutes ahead also schedules an owner reminder 30 minutes before the demo. Cancelling or closing before it runs cancels the pending reminder. The team contacts clients separately.

A pending notification stays in the database even when no key is set. Accepted means the provider returned a message ID. Check the provider for eventual delivery or bounces. Failures retry after 1, 5, 15, 60, 180 and 360 minutes. The job uses the same [idempotency key](https://resend.com/docs/dashboard/emails/idempotency-keys) on retries. Use the failed notifications filter to find affected records. An eligible failed job can be retried individually when the relevant provider is configured. After 23 hours from the first attempt, check provider history and resolve manually to avoid duplicates.

### Release checks

Keep real services disconnected during offline testing. Use Node 26.13 and `npm run test:backend:offline` for the restricted suite. The launcher checks the runtime permission model before importing the tests. It allows only specified reads, denies networking and filesystem writes, and blocks subprocesses and workers. The tests use in-memory SQLite and simulated provider responses. The regular full integration command opens a local port and writes test data.

For a release, review and include the server, both migrations, the source, adapters, tests and docs in the intended revision. A pre-existing ZIP or running preview can represent an earlier build. After backup and approval, apply `0001.sql` and `0002.sql` to a new database, or the pending migration to an existing database. Node loads both idempotent scripts on startup. D1 requires a separate migration step. The health route checks the schema objects and schedule. A healthy response cannot verify credentials, delivery, scheduled execution or backup recovery.

## Production hosting

Choose one backing store. Moving from a local preview to a separate host does not copy local leads or passwords.

### Node.js with a persistent disk

Use a fresh private data directory. Run one persistent Node process with the website directory as its working directory. Set the following in the service manager or a secret store.

| Variable | Value or purpose |
| --- | --- |
| PUBLIC_ORIGIN | The exact public HTTPS origin without a path |
| OWNER_PASSWORD | A long random secret of at least 16 characters |
| DATA_DIR | Private persistent disk location outside the app and public assets |
| HOST and PORT | Loopback and 4174 by default. For a container, set HOST to 0.0.0.0 behind an HTTPS proxy |
| TRUST_PROXY | Set to 1 only when the server exclusively accepts traffic from a trusted proxy that overwrites X-Real-IP |
| RESEND_API_KEY | Owner notification provider key |
| N8N_WEBHOOK_URL and N8N_WEBHOOK_TOKEN | Optional private automation endpoint and bearer credential |

Serve `npm start` behind HTTPS. Keep the API and site on the same origin. Forward the original Origin header and configure request limits on the proxy. Do not cache API or owner responses. Monitor `GET /api/health` and watch the inbox for notification errors. Review the website's privacy and terms copy and set a data retention policy before collecting real client data.

### Cloudflare Workers and D1

The optional Worker uses the same routes and a [D1 database](https://developers.cloudflare.com/d1/worker-api/prepared-statements/). Start from `wrangler.example.jsonc`. Create a new database with an authorised Cloudflare account, copy the template to `wrangler.jsonc`, fill in the database ID returned by the first command, then apply migrations and set secrets.

```text
npx wrangler d1 create cyrune
npx wrangler d1 migrations apply cyrune --remote
npx wrangler secret put OWNER_PASSWORD
npx wrangler secret put RESEND_API_KEY
npx wrangler deploy
```

Build first and run deploy only when ready to publish. The template uses [SPA routing](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/) and a [one-minute scheduled trigger](https://developers.cloudflare.com/workers/configuration/cron-triggers/) for reminders, retries and cleanup. Confirm DB binding, HTTPS, cron execution, API health and logins in staging. The Pages Functions adapter alone has no recurring timer. Use the Worker or Node service for the full scheduler.

### Optional automation

Leave both webhook variables unset unless the business has approved a private workflow. Use an [n8n production webhook](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/) with HTTPS and Header Auth matching `Authorization: Bearer <token>`. Treat the data as private. Only requests created with the integration enabled are eligible. The payload includes `event_id`, `event`, `lead_id`, `created_at` and submitted `data`. Owner notes stay private. Deduplicate on event_id and use the status version suffix for ordering. Keep email notifications on the built-in route to avoid duplicate messages.

## Backup, recovery and verification

Run `npm run backup` from the website directory on the Node host. The script uses [SQLite online backup](https://nodejs.org/api/sqlite.html), strips owner sessions and temporary rate limits from the copy and validates integrity and foreign keys. It prints the private snapshot location. Schedule this regularly, protect copies like original client records and keep an encrypted off-host copy. For D1 use the provider's recovery tools.

To restore, stop the Node service. Keep the current database and sidecar files together in their existing directory. Copy the verified snapshot as `cyrune.sqlite` into a **new** private directory, point DATA_DIR there, and start with provider credentials disabled. Check owner access, lead totals, reservations and pending jobs against provider history before enabling delivery again. A new directory gets a new local password unless OWNER_PASSWORD is set.

- `npm test` runs the SQLite tests, production build, desktop and mobile Chrome flows, backup check and restart check. It uses temporary databases and no live provider credentials.
- With the preview running, run `node scripts/check-contact.cjs`, `node scripts/check-chapters.cjs` and `node scripts/check-dock.cjs` to check retry handling, draft fallback, navigation and the sample workflows.
- Before launch, confirm the intended public origin, sender verification, owner password, time slots, actual delivery, backup schedule and privacy text. The local test suite cannot validate a live email account or remote deployment.

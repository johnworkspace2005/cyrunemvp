# CYRUNE website backend review

**Historical review.** This report covers the earlier backend. The managed Node app now uses [Spacemail](BACKEND.md#enable-owner-email). See the [Hostinger release instructions](hosting/hostinger/README.md#current-managed-node-deployment) for the current implementation. The original 15 offline tests passed. Deployment, provider credentials, live delivery, public DNS and the production data store were outside this run. A previous preview or ZIP can contain older code.

## Requirements and evidence

The source of truth for the visitor flows is [PRODUCT.md](PRODUCT.md), together with the actual [form](src/components/chapters/enquiry.tsx), [owner inbox](src/components/office/office.tsx) and [backend operating guide](BACKEND.md). The separate CYRUNE model kit calls its contracts a proposal for private staging. I kept the current website as the only booking intake path.

| Area | Local behavior and evidence | Boundary |
| --- | --- | --- |
| Enquiries | [Input checks and email](src/data/enquiries.js), [intake](server/api.mjs) and [database triggers](server/migrations/0001.sql) accept demo, callback and enquiry forms. The server validates contact details and consent. A request ID prevents duplicate saves. Conflicting reuse returns 409. | The inbox receipt means saved. An email draft requires the visitor to send it and reserves no slot. The website requires business, industry and email. The model kit proposes a different minimal enquiry shape, including phone-only contacts. |
| Availability | [Schedule](server/availability.mjs) and [API](server/api.mjs) apply the India date boundary and configured weekday starts. A database index protects pending and confirmed slots. Existing bookings remain visible if hours change. | A pending demo holds one 30-minute time until the owner acts. This calendar has no external calendar sync, staff capacity or automatic client invitation. |
| Owner work | [Owner API](server/api.mjs) supports expiring sessions, filters, notes, versioned decisions, calendar blocking, confirmed ICS downloads, follow-ups after 24 hours and monthly reports. | Follow-up flags require human action. Owner confirmation records a decision. The team must communicate it to the visitor separately. |
| Permission | Intake records the server time and consent wording version. [Migration 0002](server/migrations/0002.sql) cancels pending and failed work and records a withdrawal event. | This applies to the individual request. It does not erase earlier records or recall provider work. Verify withdrawal requests and handle related records and downstream copies separately. |
| Delivery | [Delivery worker](server/delivery.mjs) sends only to info@cyrunecreative.com. It supports provider acknowledgements, bounded retries, failed-job review, individual retries, job recovery and a 30-minute owner reminder for qualifying bookings. | Only mocks were used. Provider acceptance cannot prove inbox delivery. Enabling a provider will process eligible backlog. The optional n8n route sends submitted data to an approved endpoint only if enabled at intake. |
| Orbit | [Reply rules](src/data/orbit.js) and [visitor chat](src/components/ui/visitor-chat.tsx) use reviewed text and allowlisted links. Orbit neither reads the owner inbox nor creates leads. | Rule-based replies. No trained model or private knowledge service. |
| Cookie examples | [Sample records](src/components/chapters/cookie-demo.ts) and [walkthrough](src/components/chapters/cookie-workflow.tsx) are isolated from lead intake. | No operational WhatsApp, Telegram approval, Sheets sync, document indexing, private answer/extraction service or live voice workflow. These need a separate approved scope and service integrations. |
| Hosting | [Node](server/node.mjs) supports persistent SQLite and periodic queue processing. [Worker](server/worker.mjs) uses [D1 adapter](server/storage.mjs) and scheduled processing. [Backup](server/backup.mjs) is a manual snapshot command. | The [Worker template](wrangler.example.jsonc) has a placeholder database ID. The Pages adapter alone has no scheduler. No hosted migration, scheduler, restore, backup schedule or monitoring was confirmed. |

## Verification

The final [test suite](scripts/backend.test.mjs) ran on Node 26.13 with the [offline launcher](scripts/offline-backend.mjs). The runtime denied network, worker and subprocess creation and file writes. The launcher also blocked real fetch. Requests were in-memory API objects and delivery responses were fixtures. The D1 test used an SQLite stand-in. The tests generated no production accounts, credentials, leads or messages.

- All 7 original scenarios passed. They cover contact validation, concurrent bookings, retries, owner access, calendar changes, reports, provider failure and optional workflow behavior.
- All 8 added scenarios passed. They cover India midnight and custom hours, withdrawal, recovered jobs and cancellation, failed-job retry isolation, Orbit actions, Worker bindings and maintenance, migration readiness, and the exact reminder threshold.
- The first cancellation test gave the reminder an earlier due time than the receipt that triggered cancellation. The revised fixture cancels during the receipt, before the reminder is claimed. Separate coverage is still needed for real provider outcomes where a send has already started.
- The initial TypeScript check and isolated Vite build passed before the enquiry form gained the email draft fallback for an availability error.
- On 22 December 2026 at 21:15 IST, after that final edit, I reran `tsc --noEmit` and `vite build --outDir review/offline-backend-87263ce2/dist` on the working copy. Both exited with code 0. Vite 8.4.4 transformed 3,354 modules and finished in 1.96 seconds. The existing size warning remained for the tower scene bundle (1,048.39 kB minified, 283.07 kB gzip).
- I verified that the new `assets/chapters-BTfxiCqP.js` contains both the email draft option and the notice that a draft does not reserve a slot. SHA-256 hashes and modification times for all 60 files in the running preview’s original `dist/` directory were unchanged. The preview was left running. This follow-up checked compilation and build output only. Browser behavior, mobile layout, backup and restore, and live provider delivery remain unverified by these checks.

## Files changed during this review

| Purpose | Paths |
| --- | --- |
| API, calendar and queue | `server/api.mjs`, `server/availability.mjs`, `server/delivery.mjs`, `server/node.mjs`, `server/migrations/0002.sql` |
| Shared data | `src/data/enquiries.js`, `src/data/orbit.js` |
| Browser integration | `src/components/chapters/enquiry.tsx`, `src/components/office/office.tsx`, `src/components/ui/visitor-chat.tsx`, `src/components/ui/PromptBar.jsx` |
| Tests and documentation | `scripts/backend.test.mjs`, `scripts/offline-backend.mjs`, `package.json`, `README.md`, `BACKEND.md`, `BACKEND-REVIEW.md` |

## Before launch

1. Review the working tree. The server, adapters, migrations and other application files are currently untracked. Include them in the intended release and verify a clean checkout builds. Keep private data and secrets out of the release.
2. Approve the booking hours, owner responsibility for confirmations, contact wording, data retention and deletion process. Reconcile the website and proposed model contracts before any private integration.
3. With deployment approval, choose one host. Back up any existing data first. Use a persistent Node volume or bind D1, apply pending migrations and enable the scheduled Worker. Start with providers disconnected and an isolated staging database. Follow [the runbook](BACKEND.md).
4. With permission, configure the hosting origin, owner access and separate service secrets. Confirm the mailbox or forwarding rule receives at info@cyrunecreative.com. Verify the cyrunecreative.com sender for website@cyrunecreative.com. Review queued records before enabling the sending key. Leave optional automation disabled until its data transfer is approved.
5. After authorisation for real verification, test an approved staging enquiry end to end. Match the reference in the private inbox and actual recipient mailbox, check Reply-To, confirm and cancel a demo, and verify reminder behavior, monitoring and recovery. Check desktop and mobile against the release build. Obtain launch approval before routing the public domain.

# CYRUNE on Hostinger

## Website

The default `main` branch contains the React project, API, migrations, packaging scripts and tests. Keep that source tree out of the public web root. The `hostinger` branch is an independent snapshot of the built website with `index.html`, `.htaccess`, `favicon.svg` and `assets/` in the root.

- For a direct Git checkout into an empty PHP/HTML site, select `hostinger`. There is no server entry file or package installation on this branch.
- For a managed Vite build from GitHub, select `main`, the repository root, Node 24, `npm ci`, build command `npm run build:hostinger` and output directory `dist`. Serve that directory as a static site. Check direct navigation to `/owner`, `/book-demo`, `/privacy` and `/terms`.
- An update to `main` does not regenerate the snapshot branch. Use the Vite build for continuous builds or publish a new reviewed snapshot separately. Check staging before enabling automatic deployments.

## API

The static site uses relative `/api/*` requests. The Cloudflare Worker uses D1 for data storage and a scheduled handler for reminders. It runs on the same HTTPS hostname as the frontend. Publishing only the frontend leaves the owner inbox disconnected. The fallback prepares an email draft without saving a booking.

1. Build the frontend and create a new, empty local output folder. In PowerShell run `./hosting/hostinger/pack.ps1 -Frontend ./dist -Destination <output-folder>`. This produces a website ZIP and a separate API ZIP with staging and production Wrangler templates. Keep the API ZIP outside the public web directory.
2. Use a new D1 database for each environment. In a private extraction of the API ZIP put its ID in the corresponding template. Check the database and route before applying both SQL migrations. The staging hostname is `preview.cyrunecreative.com`. The production hostname is `cyrunecreative.com`. Both require proxied website DNS and a valid HTTPS origin.
3. After approval, deploy the appropriate API configuration with Wrangler. Use the HTTPS `/api/*` route only. The Worker handles the API, while Hostinger serves the remaining requests. Keep the existing mailbox records when pointing the website.
4. Set a unique `OWNER_PASSWORD` of at least 16 characters in Worker secrets. Until owner access and D1 are configured the API returns 503. Keep secrets outside the repository and all frontend variables. Inspect the pending queue before adding a `RESEND_API_KEY`. Existing queued notifications can send when a key is added.
5. Check `/api/health`, `/api/enquiries`, owner access and availability. Use a separate staging database for test bookings. See [backend operations](../../BACKEND.md) for notification, consent and recovery details.

## Offline release checks

Run `npm run test:backend:offline` with Node 26.13. To check both ZIPs separately, extract the website to `public/` and API to `api/` under a fresh temporary folder. From that folder run the following with the absolute path to the checker substituted in both positions.

```text
node --permission --allow-fs-read=./public --allow-fs-read=./api --allow-fs-read=<checker> <checker>
```

The checker is `hosting/hostinger/check.mjs`. It refuses to run when network, child processes, workers or file writes are allowed. It uses in-memory SQLite and mocked delivery. Live DNS, TLS, Worker routing, site rewrites and email delivery require separate verification.

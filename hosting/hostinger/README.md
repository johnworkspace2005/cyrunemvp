# CYRUNE on Hostinger

## Current managed Node deployment

The production site runs the frontend, SEO pages and API together. The root `hostinger.json` identifies the active site folder and public aliases. Keep the primary folder name unchanged when updating this site. It determines the location of the private database. Each hostname has its own secure session.

1. In a clean checkout of `main`, run `npm ci` and `npm run build:hostinger:node`. The command prints the path to a new directory under `review/`. It contains the Vite build, public hostname configuration, Node entry point, production dependencies manifest and lockfile, server modules, shared data and migrations.
2. For an approved redeployment, archive the **contents** of that directory at the root of a private ZIP. Back up the existing site and database first. Hostinger installs Nodemailer using the runtime manifest. Keep its version aligned with the root package and lockfile.
3. Use Hostinger Node 24, app type Other, entry `server.js`, with no build command or output folder for this prebuilt release. Use a private upload. Never put the release ZIP or database under public_html. Preserve the existing private database at `domains/<primary site>/cyrune-private/cyrune.sqlite`. Back up before a rollout.
- Keep `OWNER_PASSWORD` in the site's Web app → Environment variables. Use at least 16 characters. Set `SPACEMAIL_PASSWORD` privately and keep `CYRUNE_EMAIL_ENABLED=false` until the [email checks](../../BACKEND.md#enable-owner-email) and backlog review are complete. Apply changes and restart the app. Switching to `true` releases pending mail.
- Copy [maintenance.sh](maintenance.sh) to the primary site's private `cyrune-private/` folder with LF line endings. Keep exactly one Hostinger custom cron job per minute (`* * * * *`). Use a plain command as below, replacing the two placeholders with the hosting username and the primary site folder from `hostinger.json`. The script resolves the active Node 24 release on every invocation.

```sh
/bin/sh /home/<username>/domains/<primary-site>/cyrune-private/maintenance.sh
```

After a restart, compare the live `/api/enquiries` email flag with the intended setting. The scheduled process reads the environment file directly. The web process may still have a different value until Hostinger applies the change in hPanel. Compare the private `last-start` and `last-run` modification times across two minutes. The script only updates `last-run` after maintenance exits successfully. Check the queue for failed notifications separately. Check `/api/health`, `/api/availability` and dashboard access. An accepted job must not be submitted again to test delivery.

The static website and Cloudflare Worker instructions below describe a separate deployment option. Deploying the static branch directly over this Node site would disconnect its API.

## Legacy static website

The default `main` branch contains the React project, API, migrations, packaging scripts and tests. Keep that source tree out of the public web root. The `hostinger` branch is an independent snapshot of the built website with `index.html`, `.htaccess`, `favicon.svg` and `assets/` in the root.

- For a direct Git checkout into an empty PHP/HTML site, select `hostinger`. There is no server entry file or package installation on this branch.
- For a managed Vite build from GitHub, select `main`, the repository root, Node 24, `npm ci`, build command `npm run build:hostinger` and output directory `dist`. Serve that directory as a static site. Check direct navigation to `/owner`, `/book-demo`, `/privacy` and `/terms`.
- An update to `main` does not regenerate the snapshot branch. Use the Vite build for continuous builds or publish a new reviewed snapshot separately. Check staging before enabling automatic deployments.

## Legacy Worker API

The static site uses relative `/api/*` requests. The Cloudflare Worker uses D1 for data storage and a scheduled handler for reminders. It runs on the same HTTPS hostname as the frontend. Publishing only the frontend leaves the owner inbox disconnected. The fallback prepares an email draft without saving a booking.

1. Build the frontend and create a new, empty local output folder. In PowerShell run `./hosting/hostinger/pack.ps1 -Frontend ./dist -Destination <output-folder>`. This produces a website ZIP and a separate API ZIP with staging and production Wrangler templates. Keep the API ZIP outside the public web directory.
2. Use a new D1 database for each environment. In a private extraction of the API ZIP put its ID in the corresponding template. Check the database and route before applying both SQL migrations. The staging hostname is `preview.cyrunecreative.com`. The production hostname is `cyrunecreative.com`. Both require proxied website DNS and a valid HTTPS origin.
3. After approval, deploy the appropriate API configuration with Wrangler. Use the HTTPS `/api/*` route only. The Worker handles the API, while Hostinger serves the remaining requests. Keep the existing mailbox records when pointing the website.
4. Set a unique `OWNER_PASSWORD` of at least 16 characters in Worker secrets. Until owner access and D1 are configured the API returns 503. The alternative Worker is inbox-only. The current Node deployment handles Spacemail.
5. Check `/api/health`, `/api/enquiries`, owner access and availability. Use a separate staging database for test bookings. See [backend operations](../../BACKEND.md) for notification, consent and recovery details.

## Offline release checks

Run `npm run test:backend:offline` with Node 26.13. To check both ZIPs separately, extract the website to `public/` and API to `api/` under a fresh temporary folder. From that folder run the following with the absolute path to the checker substituted in both positions.

```text
node --permission --allow-fs-read=./public --allow-fs-read=./api --allow-fs-read=<checker> <checker>
```

The checker is `hosting/hostinger/check.mjs`. It refuses to run when network, child processes, workers or file writes are allowed. It checks the inbox and queued jobs in memory. The Node backend suite separately checks Spacemail with mocked delivery.

# CYRUNE

React, TypeScript and Vite website for the five CYRUNE Cookies.

## Hostinger

The live site uses a [managed Hostinger Node 24 app](hosting/hostinger/README.md#current-managed-node-deployment) with a private SQLite database. It serves the frontend, booking API, owner dashboard and [Spacemail notifications](BACKEND.md#enable-owner-email) together. Publishing the static `hostinger` branch or `dist` alone would disconnect the backend.

Use `main` for the current site. After installing dependencies, run `npm run build:hostinger:node` to prepare a private Node release locally. This does not publish it. Hostinger keeps the database, environment variables and scheduled job separately.

## Search and answer pages

The Node server renders the [Cookie pages](https://cyrunecreative.com/cookies/nila), [questions and matching FAQ structured data](https://cyrunecreative.com/questions), sitemap, robots directives and [AI text index](https://cyrunecreative.com/llms.txt). Run `npm run test:seo` to check the public pages and indexing rules. The homepage shows the five Cookies as automations, with a working demo in [How it works](https://cyrunecreative.com/#how-it-works).

## Development

Use Node.js 24 or 26 and run `npm ci`, then `npm run dev`.
Run `npm run build` and `npm start` to serve the full website and API at http://127.0.0.1:4174/. See [backend operations](BACKEND.md) for local access, mail and deployment.

## Browser checks

Build, run `npm start`, set `PREVIEW_URL=http://127.0.0.1:4174/`, then run any of these in installed Chrome:

- `npm run test:browser` for the hero, building, orbit and five automation panels.
- `node scripts/check-how.cjs` for every path of the How it works player.
- `node scripts/check-navigation.cjs` for the dock, Cookies menu, page links, forms and footer from 320 to 1440 pixels.
- `node scripts/check-chapters.cjs`, `check-cookie-play.cjs` and `check-qa-polish.cjs` for the demo and sections.
- `node scripts/check-contact.cjs` and `check-enquiry-validation.cjs` for the forms.

`check-dial`, `check-cookie-steps`, `check-intro-fallback`, `check-tunnel`, `check-scramble`, `check-motion`, `check-stalls`, `check-cookies`, `check-nav`, `check-dock`, `check-mobile` and `check-section-spacing` describe the earlier film intro and dial, which the homepage no longer uses.

## Client enquiries

Demo requests, callbacks and enquiries share a private owner inbox at `/owner`. The backend reserves the requested time until the owner closes or cancels it. A receipt confirms a database save. Notifications are queued for **info@cyrunecreative.com** only. Running without a backend falls back to an email draft. Orbit uses site FAQs, with the same answers available offline.

Use `npm run test:backend:offline` on Node 26.13 for in-memory tests with network access and file writes blocked. The optional `npm run test:integration` requires a build and Chrome. It starts an isolated local server and makes loopback requests.

## How it works

The player at `/how-it-works` shows each Cookie's automation as a map, beside what the customer sees and what reaches the owner. Visitors change what happens next and watch another path. Each `/cookies/` page uses the same player for its own Cookie. Edit the steps, the seven shared rules and the Telegram commands in `src/components/how/engine-data.ts`. Public text describes what the Cookies do and never names internal tools or suppliers. `/how-it-works?cookie=ori` opens on one Cookie.

On the homepage, `/#try-it` is the hands-on demo for Real estate, Clinic or Coaching. All cases are invented and held in memory, so refreshing clears them. Neither one contacts a messaging service, workflow server, knowledge base, spreadsheet or calendar.

## Navigation and motion

The dock and footer link to pages. Links such as `/#ori` open that Cookie's automation on the homepage. Lenis smooths mouse and trackpad scrolling, and touch uses native scroll. See [DESIGN.md](DESIGN.md).

## Components

- [Watermelon Continuous Tabs](https://github.com/WatermelonCorp/watermelon-platform/blob/main/src/data/contents/animated-components/continuous-tabs/original.tsx) adapted to controlled examples and dock links.
- The About sentence follows [Text Reveal](https://magicui.design/docs/components/text-reveal) from Magic UI, written for this site.
- [Kokonut UI Slide Text Button](https://kokonutui.com/r/slide-text-button.json) adapted to Vite for booking.

The license files for these components are in src/components/chapters.

## Industry photography

- [0.webp on Unsplash](https://images.unsplash.com/photo-1629909613654-28e377c37b09)
- [1.webp on Unsplash](https://images.unsplash.com/photo-1523240795612-9a054b0db644)
- [2.webp on Unsplash](https://images.unsplash.com/photo-1600607687939-ce8a6c25118c)
- [3.webp on Unsplash](https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1)
- [4.webp on Unsplash](https://images.unsplash.com/photo-1492144534655-ae79c964c9d7)
- [5.webp on Unsplash](https://images.unsplash.com/photo-1581578731548-c64695cc6952)

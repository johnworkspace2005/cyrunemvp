# CYRUNE

React, TypeScript and Vite website for the five CYRUNE Cookies.

## Hostinger

The live site uses a [managed Hostinger Node 24 app](hosting/hostinger/README.md#current-managed-node-deployment) with a private SQLite database. It serves the frontend, booking API, owner dashboard and [Spacemail notifications](BACKEND.md#enable-owner-email) together. Publishing the static `hostinger` branch or `dist` alone would disconnect the backend.

Use `main` for the current site. After installing dependencies, run `npm run build:hostinger:node` to prepare a private Node release locally. This does not publish it. Hostinger keeps the database, environment variables and scheduled job separately.

## Search and answer pages

The Node server renders the [Cookie pages](https://cyrunecreative.com/cookies/nila), [questions and matching FAQ structured data](https://cyrunecreative.com/questions), sitemap, robots directives and [AI text index](https://cyrunecreative.com/llms.txt). Run `npm run test:seo` to check the public pages and indexing rules. The animated homepage includes the five themed Cookies and a 3D phone beside the laptop in [How it works](https://cyrunecreative.com/#how-it-works).

## Development

Use Node.js 24 or 26 and run `npm ci`, then `npm run dev`.
Run `npm run build` and `npm start` to serve the full website and API at http://127.0.0.1:4174/. See [backend operations](BACKEND.md) for local access, mail and deployment.

## Browser checks

Start `npm run preview -- --port 4173` after building. In another terminal run
`npm run test:browser`, `node scripts/check-dial.cjs` and `node scripts/check-intro-fallback.cjs`.
These checks use installed Chrome. Set PREVIEW_URL to override the preview address.

The muted CRT film plays before the SVG title. Scroll through the glass tower to rotate the five Cookies on the Orbital Dial.
Motion preferences are respected. The hero uses pre-rendered WebP animation sheets and glass lighting.
The shared Web Components are included in src/shared. TechText and ScrambledText are adapted from React Bits.

Run `node scripts/check-chapters.cjs` and `node scripts/check-dock.cjs` with PREVIEW_URL set to your preview URL for the interactive sections. The example conversations are local. Legal links open `/privacy` and `/terms` on this site. Test forward and reverse wheel and touch gestures with `node scripts/check-cookie-steps.cjs`.

## Client enquiries

Demo requests, callbacks and enquiries share a private owner inbox at `/owner`. The backend reserves the requested time until the owner closes or cancels it. A receipt confirms a database save. Notifications are queued for **info@cyrunecreative.com** only. Running without a backend falls back to an email draft. Orbit uses site FAQs, with the same answers available offline.

Use `npm run test:backend:offline` on Node 26.13 for in-memory tests with network access and file writes blocked. The optional `npm run test:integration` requires a build and Chrome. It starts an isolated local server and makes loopback requests.

## Interactive Cookie demo

Open /#how-it-works or /how-it-works. Choose Real estate, Clinic or Coaching and play the story or operate each Cookie. All three cases use separate in-memory records. Refresh clears them. Owner view displays the customer conversation, pending work and activity for the selected case. Approval changes a simulated event. Take over skips that event. Milo, Luma and Tavi are feature previews. The messages, voice note transcripts, FAQ excerpts, availability, timestamps and alerts are examples. The demo never contacts a messaging service, workflow server, knowledge base, spreadsheet or calendar.

## Navigation and motion

The dock links directly to #nila, #ori, #milo, #luma and #tavi. The section menu links to #home, #how-it-works, #industries, #pricing, #about, #questions and #book-demo. A direct link opens without playing the opening film. ScrollTrigger animates the inner surfaces while the scroll targets stay fixed in the document. Touch uses native scroll and reduced motion bypasses the camera and leaf animations.

## Components

- [Watermelon Continuous Tabs](https://github.com/WatermelonCorp/watermelon-platform/blob/main/src/data/contents/animated-components/continuous-tabs/original.tsx) adapted to controlled examples and dock links.
- [React Bits Glare Hover](https://github.com/DavidHDev/react-bits/tree/main/src/ts-default/Animations/GlareHover) for the team selector.
- [Kokonut UI Slide Text Button](https://kokonutui.com/r/slide-text-button.json) adapted to Vite for booking.

The license files for these components are in src/components/chapters.

## Industry photography

- [0.webp on Unsplash](https://images.unsplash.com/photo-1629909613654-28e377c37b09)
- [1.webp on Unsplash](https://images.unsplash.com/photo-1523240795612-9a054b0db644)
- [2.webp on Unsplash](https://images.unsplash.com/photo-1600607687939-ce8a6c25118c)
- [3.webp on Unsplash](https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1)
- [4.webp on Unsplash](https://images.unsplash.com/photo-1492144534655-ae79c964c9d7)
- [5.webp on Unsplash](https://images.unsplash.com/photo-1581578731548-c64695cc6952)

# First Light Films — React landing page

Cinematic product-ad agency landing page (Vite + React 18).

## Run
```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
```

## Analytics (Google Analytics + Mixpanel)
Both are switched on by env vars, read at build time: locally in `.env` (template in `.env.example`), on the live site in the
Cloudflare Pages project's variables (Settings → Variables and Secrets). `src/analytics.js` loads them on every page in
production builds only (never in `vite` dev) and sends each event to whichever is on, under the same name and params.
- `VITE_GA_ID` — GA4 Measurement ID (`G-…`). Loads gtag.js.
- `VITE_MIXPANEL_TOKEN` — Mixpanel project token (eu.mixpanel.com → project → Settings → Project Settings → Access Keys →
  Project Token). Loads the `mixpanel-browser` SDK as a separate chunk and sends to the EU data centre (`api-eu.mixpanel.com`),
  where the project lives; a US-region project would need that host changed. Page views go out as `$mp_web_page_view`.

Events: the brief form sends `generate_lead` on submit (GA: mark it as a key event; Mixpanel: it is the conversion to put in
funnels), and each landing-page section sends `section_view` (param `section`: hero / work / clients / contact) the first time
it is seen.

## Deploy
The live site (lastframe.studio) is a Cloudflare Pages project (`lastframe`) that builds from the `main` branch on GitHub:
push to `main` and Pages deploys it. `wrangler.jsonc` / `npm run deploy` target a separate Worker on workers.dev only.

## Where things live
- `src/data.js` — ALL content: ticker lines, projects, services, process steps, carousel tiles, email. Edit here first.
- `src/components/` — one component per section.
- `src/styles.css` — the full design system (tokens at the top of `:root`).

## Notes
- The booking form (`src/components/Contact.jsx`) currently shows a success message on submit — wire `onSubmit` to your backend/email service.
- Carousel tiles are self-playing animated placeholders; swap each `<Tile/>` for a `<video muted autoPlay loop playsInline src=...>` when you have real footage.
- Client marquee intentionally shows categories, not fake brands — drop your real logos into `Clients.jsx`.

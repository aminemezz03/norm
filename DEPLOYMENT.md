# Deployment checklist (Netlify + Railway + Supabase)

Use this when shipping the Astro site, Payload CMS, and Postgres.

## Architecture

| Service    | Role                                      |
|-----------|--------------------------------------------|
| Supabase  | PostgreSQL (`DATABASE_URL` for Payload)   |
| Railway   | Payload CMS (Next.js: build + `next start`) |
| Netlify   | Astro marketing site + blog (SSR)         |

## Supabase

- [ ] Create a project and enable Postgres.
- [ ] Copy the **database connection string** into Railway as `DATABASE_URL` (use **pooler / transaction** mode if Payload or hosting docs recommend it for your connection type).
- [ ] Note any SSL requirements (`?sslmode=require` etc.) per Supabase docs.

## Railway (CMS)

- [ ] New service from this repo; set **root directory** to `cms` (or run commands from monorepo root — match how you install/build).
- [ ] **Build**: e.g. `npm ci` (or `yarn`) then `npm run build` in `cms`.
- [ ] **Start**: `npm run start` (or `next start -p 3000` as in `cms/package.json`).
- [ ] Set env vars at minimum:
  - [ ] `DATABASE_URL` — from Supabase
  - [ ] `PAYLOAD_SECRET` — long random string
  - [ ] Any other vars your `cms` `.env` / `payload.config.ts` expects
- [ ] Deploy and confirm `https://<your-railway-url>/admin` loads.
- [ ] Copy the **public HTTPS base URL** of the CMS (no trailing slash) for the next step.

## Netlify (Astro site)

- [ ] Use **`@astrojs/netlify`** adapter (blog uses `prerender = false` — needs SSR on Netlify, not static-only).
- [ ] Build from repo root: `npm ci` + `npm run build` (root `package.json` `build` = `astro build`).
- [ ] Set **`PUBLIC_PAYLOAD_URL`** to the Railway CMS URL (e.g. `https://your-app.up.railway.app`).
- [ ] If API/admin blocks origins, configure CORS or allowed origins so the Netlify site can call the CMS.

## Smoke test

- [ ] Open deployed site; pages that load blog/list/detail work.
- [ ] Create or edit a post in Payload admin; confirm the site shows it (may depend on caching — hard refresh if needed).

## Optional later

- [ ] Custom domains for Netlify + Railway.
- [ ] Same-site cookies / auth only if you add protected flows.

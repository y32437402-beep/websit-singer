# Yazdan Music — Public Website

Public-facing React + Vite website for Yazdan Rezvani.

## Local development

```bash
npm ci
npm run dev
```

## Production build

```bash
npm run build
```

Vite writes the production site to `dist/`.

## Environment variables

The public site uses the local catalog in `src/data/tracks.js` by default and does not require Supabase credentials for that mode.

Optional public Supabase catalog mode:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_MUSIC_SOURCE=supabase
VITE_SITE_URL=https://artist-music-website.onrender.com
```

Only a public/publishable key belongs in frontend environment variables. Never add a Supabase `service_role` key, passwords, private tokens, or real `.env` files to this repository.

## Music files

- Audio files: `public/audio/`
- Cover images: `public/covers/`
- Catalog: `src/data/tracks.js`

Each track's `slug` is used for its `/music/:slug` page. Public asset URLs should start with `/audio/` or `/covers/` (do not include the `public` directory name).

## Deployment

Build command: `npm ci && npm run build`

Publish directory for a Render Static Site: `dist`

For client-side routes such as `/music/:slug`, configure a rewrite to `/index.html` with status `200` if the Render service is a Static Site.

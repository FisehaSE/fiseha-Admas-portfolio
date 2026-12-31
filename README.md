# Fiseha Admas portfolio

Static Next.js portfolio for GitHub Pages. The site is built with the App Router, React, TypeScript, Tailwind CSS, and Motion. Contact messages use the Supabase `contact-message` Edge Function.

## Local development

Requires Node.js 20.9 or newer.

```sh
npm ci
npm run dev
```

## Checks and static export

```sh
npm run lint
npm run typecheck
npm run build
```

Next.js writes the static site to `out/`. `next.config.ts` sets `output: "export"`, the repository `basePath`, and unoptimized images for static hosting.

## Contact form

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` for local development. In GitHub, add both as Actions repository variables; the Pages workflow embeds them during the static build. The anon/publishable key is designed for browser use. Never put a service-role key in either variable.

The contact form inserts trimmed `name`, `email`, and `message` values directly into `public.contact_messages`. Apply `supabase/policies/contact_messages_public_insert.sql` in the Supabase SQL Editor to allow anonymous inserts. It does not create or alter the table and grants no read access. This browser insert bypasses the existing Edge Function's server-side rate limit.

## GitHub Pages

The workflow in `.github/workflows/deploy.yml` deploys the `out/` export after pushes to `main`. In the repository's Settings → Pages, set the publishing source to **GitHub Actions**.

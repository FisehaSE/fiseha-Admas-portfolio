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

The contact form calls the `contact-message` Supabase Edge Function. The function saves trimmed `name`, `email`, and `message` values into the existing `public.contact_messages` table and sends an email notification with Resend. Deploy it with `supabase functions deploy contact-message --no-verify-jwt`, then set these Supabase Function secrets: `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and `RESEND_FROM_EMAIL`. `CONTACT_TO_EMAIL` is the inbox that should receive submissions; `RESEND_FROM_EMAIL` must be a sender verified with Resend. The function also uses the Supabase-provided `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` only on the server. If you previously applied `supabase/policies/contact_messages_public_insert.sql`, run it again to remove the old direct browser-insert permission.

## GitHub Pages

The workflow in `.github/workflows/deploy.yml` deploys the `out/` export after pushes to `main`. In the repository's Settings → Pages, set the publishing source to **GitHub Actions**.

# Fiseha Admas portfolio

Static Next.js portfolio for GitHub Pages. The site is built with the App Router, React, TypeScript, Tailwind CSS, and Motion. Contact messages are handled by a Supabase Edge Function and emailed with Resend.

## Local development

Requires Node.js 20.9 or newer.

```sh
npm ci
npm run dev
```

Create `.env.local` with the public Supabase values when the contact service is configured:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

These browser values are public. Do not put the Supabase service key or Resend key in this file, GitHub, or the website.

## Checks and static export

```sh
npm run lint
npm run typecheck
npm run build
```

Next.js writes the static site to `out/`. `next.config.ts` sets `output: "export"`, the repository `basePath`, and unoptimized images for static hosting.

## Contact service

The browser calls the `contact-message` Supabase Edge Function. Apply the migration in `supabase/migrations/`, then deploy the function with the Supabase CLI:

```sh
supabase db push
supabase functions deploy contact-message --no-verify-jwt
```

Set `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONTACT_TO_EMAIL`, and `SUPABASE_SERVICE_ROLE_KEY` in Supabase Edge Function secrets. `SUPABASE_URL` is provided by Supabase. Keep the service key and Resend key in Supabase only. The migration enables RLS on both tables and grants no public access; the function uses the service key to save messages.

The function accepts requests from the GitHub Pages origin and local development. It validates form fields, ignores the honeypot, limits each IP fingerprint to five requests per ten minutes, saves the message, and then sends a Resend notification.

## GitHub Pages

The workflow in `.github/workflows/deploy.yml` deploys the `out/` export after pushes to `main`. In the repository's Settings → Pages, set the publishing source to **GitHub Actions**. The Supabase project URL is set in the workflow. Add `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` as a repository variable or a `github-pages` environment variable to enable the contact form in the exported site.

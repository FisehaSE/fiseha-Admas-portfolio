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

Set `NEXT_PUBLIC_SUPABASE_FUNCTION_URL` to the deployed function URL (`https://YOUR_PROJECT_REF.supabase.co/functions/v1/contact-message`). Copy `.env.example` to `.env.local` for local development. In GitHub, add the same value as an Actions repository variable named `NEXT_PUBLIC_SUPABASE_FUNCTION_URL`; the Pages workflow embeds it during the static build.

The contact form validates fields in the browser, includes a honeypot, and displays status messages returned by Supabase. The deployed Edge Function also requires `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and `RESEND_FROM_EMAIL` as Supabase function secrets.

## GitHub Pages

The workflow in `.github/workflows/deploy.yml` deploys the `out/` export after pushes to `main`. In the repository's Settings → Pages, set the publishing source to **GitHub Actions**.

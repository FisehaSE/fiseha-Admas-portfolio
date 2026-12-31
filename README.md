# Fiseha Admas portfolio

Static Next.js portfolio for GitHub Pages. The site is built with the App Router, React, TypeScript, Tailwind CSS, and Motion. Contact messages are submitted to Formspree from the browser.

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

## Contact form and CV

Before deploying, replace `[TODO: FORM_ENDPOINT]` in `components/contact-form.tsx` with your Formspree endpoint URL. The form uses browser-side validation, a honeypot, and status messages. Until an endpoint is added, it reports that setup is incomplete.

Add your real PDF at `public/assets/Fiseha-Admas-CV.pdf` to enable the Download CV button. See `public/assets/README.md`.

## GitHub Pages

The workflow in `.github/workflows/deploy.yml` deploys the `out/` export after pushes to `main`. In the repository's Settings → Pages, set the publishing source to **GitHub Actions**. The Formspree endpoint is part of the static site source and does not require a GitHub secret.

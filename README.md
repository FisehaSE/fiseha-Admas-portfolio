# Fiseha Admas portfolio

A static HTML portfolio built with vanilla HTML, CSS, and JavaScript. The Node.js build in `scripts/build.mjs` generates the deployable site in `dist/`.

## Local build and checks

Requires Node.js 20.9 or newer:

```sh
npm ci
npm run lint
npm test
FORMSPREE_ENDPOINT="https://formspree.io/f/<your-form-id>" npm run build
npm run check
```

PowerShell:

```powershell
$env:FORMSPREE_ENDPOINT = "https://formspree.io/f/<your-form-id>"
npm.cmd run build
npm.cmd run check
```

The build uses these environment variables:

- `FORMSPREE_ENDPOINT`: required HTTPS Formspree form endpoint.
- `SITE_URL`: optional absolute production origin; defaults to `https://fiseha-admas-portfolio.com`.
- `DEPLOY_ENV`: set to `production` for production indexing, or another value for preview builds.

Copy `.env.example` to `.env.local` for local configuration. Do not commit a real endpoint if you prefer to keep the form identifier private.

## Deployment

Build the static output and publish the `dist/` directory on any static host:

```sh
npm run build
```

Set `FORMSPREE_ENDPOINT` and `SITE_URL` in the host's build environment. Set `DEPLOY_ENV=production` for the production build. Preview builds should use another `DEPLOY_ENV` value so the generated HTML and `robots.txt` disallow indexing.

The site does not require a server runtime or serverless functions.

## Formspree contact form

Create a form in the Formspree dashboard, copy its HTTPS endpoint, and set `FORMSPREE_ENDPOINT`. The endpoint is inserted into the generated HTML and is not a secret. The contact form includes native HTML submission support and client-side validation.

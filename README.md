# Fiseha Admas portfolio

This repository is a static HTML portfolio, not a React/Next.js app or a client-side router. `index.html` is the pre-rendered page, `src/client/` contains browser ES modules, `src/domain/` contains JSDoc-typed site/content data and contact validation, and `src/services/` contains the browser API adapter. The Node build writes the deployable site to `dist/`; Vercel serves the Node.js functions in `api/`.

## Local build and checks

Requires Node.js 20.9 or newer:

```sh
npm ci
npm run lint
npm test
npm run build
npm run check
```

`npm run build` requires `FORMSPREE_ENDPOINT` to be set in the shell or Vercel build environment; plain Node does not automatically load `.env.local`. For PowerShell, set the endpoint from your Formspree dashboard before building:

```powershell
$env:FORMSPREE_ENDPOINT = "https://formspree.io/f/<your-form-id>"
npm.cmd run build
npm.cmd run check
```

`npm run lint` syntax-checks JavaScript. This project has no TypeScript compiler or separate typecheck command; portfolio data is documented with JSDoc and validated during builds. `npm run check` validates generated metadata, preview indexing directives, local assets, page landmarks, and contact form configuration.

## Vercel deployment and canonical URL

Connect the repository to Vercel and set **Production Branch** to `main`. Commits merged or pushed to `main` produce production deployments; other branches and pull requests produce preview deployments. Vercel uses `npm run build` and publishes `dist/` as configured in `vercel.json`.

The canonical origin defaults to `https://fiseha-admas-portfolio.com`. The production build can override it with the `SITE_URL` environment variable. To use the configured primary origin:

1. In Vercel, open the project and go to **Settings → Domains**.
2. Add the custom domain and follow Vercel's displayed DNS instructions at your registrar. Wait for Vercel to verify DNS and issue TLS.
3. Set `SITE_URL` to `https://fiseha-admas-portfolio.com` in the Vercel **Production** environment, then redeploy `main`.
4. Confirm the canonical link, Open Graph URLs, `robots.txt`, and `sitemap.xml` all use that origin.

`.env.example` lists supported variables. Vercel supplies `VERCEL_ENV` automatically. Preview/development builds emit `noindex, nofollow` metadata and a `robots.txt` that disallows crawling; they keep the production origin as canonical. Do not set `SITE_URL` to a preview hostname.

The build reads `SITE_URL` and falls back to `siteConfig.productionOrigin` in `src/domain/portfolio-data.js`. Vercel permanently redirects both the existing production `.vercel.app` root and its nested paths to the custom domain; preview hosts are not redirected. The explicit root redirect ensures the browser reaches the canonical origin before loading same-origin scripts, styles, and images.

## Routing and search/social metadata

This is one server-rendered static HTML document, not a client-only SPA. Its section navigation uses hash URLs (`/#about`, `/#education`, `/#skills`, and `/#direct-message`); refreshing those URLs requests `/` and the browser restores the fragment. There are no `/projects/:slug` or other path-based pages in this repository. Vercel deliberately has no catch-all SPA rewrite: rewriting unknown paths to the home page would return unrelated content with a homepage canonical URL instead of a real project page. Add verified project content and generate actual static routes before publishing project URLs.

The single page includes canonical, description, Open Graph, Twitter, and JSON-LD `Person` metadata at build time. The build creates a default 1200 x 630 `og-image.png`, and generates `robots.txt` and `sitemap.xml` for the canonical origin. `portfolioContent.lastUpdated` in `src/domain/portfolio-data.js` is the source for the page's last-updated metadata and sitemap `lastmod`. The page presents Home, About, Education, Skills, Projects, and Contact sections in a vertical content flow, with the navigation rail at the right on desktop and at the top on small screens. Project cards are generated from verified entries in `portfolioContent.projects`; metrics remain empty until verified data is available.

Because there is one static route, metadata is page-level rather than per-route. Search/social crawlers receive the rendered HTML and metadata without running JavaScript; there is no client-side head-management SEO trade-off for current sections. This does not produce unique metadata for hypothetical project routes.

## Content data

`src/domain/portfolio-data.js` contains JSDoc types, site configuration, an ISO `lastUpdated` date, and validated project/metric arrays. Add only projects with descriptions, roles, technologies, and real HTTPS links; add metrics only with a source/context. The builder rejects malformed entries rather than generating fake project data. No CMS is configured.

## Formspree contact form

The browser submits the form's `FormData` directly to Formspree with `Accept: application/json`; the form's `action` and `method="POST"` also support ordinary HTML submission when JavaScript is unavailable. The same build-time `FORMSPREE_ENDPOINT` value configures both paths. Client-side field validation, per-field errors, loading/success/failure states, request timeouts, and a `_gotcha` honeypot are included. Vercel's CSP allows only the configured Formspree host for form and fetch submissions.

The client distinguishes validation (400/422), rate limits (429), endpoint/domain configuration (401/403/404/405), service failures (5xx), request timeouts, and network/CORS rejections. Rejected requests log a structured error code and HTTP status in the browser console without logging form contents. The portfolio has no contact API function or Server Action, so Vercel Runtime Logs do not contain individual contact submissions; use browser DevTools and the Formspree dashboard for delivery diagnostics. A browser cannot reliably distinguish a CORS block from a network failure because both reject `fetch()` without an HTTP response.

The contact form no longer uses the old Resend/Upstash `/api/contact` route. The endpoint is a public form identifier, not a secret; do not put email credentials or private keys in browser code. If a deployed page still has `action="/api/contact"`, it is serving an older build and must be redeployed from this source after setting `FORMSPREE_ENDPOINT`.

### Formspree setup

1. Create a form in the [Formspree dashboard](https://formspree.io/forms) and set its notification recipient. Complete any recipient verification requested by Formspree.
2. Copy the exact endpoint shown in the form's **Integration** tab (format: `https://formspree.io/f/<form-id>`; see [Formspree's hash-ID guide](https://help.formspree.io/articles/the-forms-api/getting-your-form-s-hashid)).
3. Set `FORMSPREE_ENDPOINT` to that value in Vercel **Project → Settings → Environment Variables** for Production and any Preview environment you want to test, then redeploy. The value is inserted into the built HTML as the form action.
4. If you have enabled domain restrictions in Formspree, allow the deployed portfolio domain.

No Resend or Upstash credentials are needed for contact delivery. Keep `.env.local` ignored and do not commit a real endpoint if you prefer to keep the form identifier out of the repository.

### Local testing

Copy `.env.example` to `.env.local` and set `FORMSPREE_ENDPOINT` to your actual dashboard endpoint. Vercel CLI can load `.env.local` when running `vercel dev`; install it if needed with `npm install --global vercel`. Submit a test message from the local page and check the Formspree dashboard and configured inbox. This sends a real submission, so use test data.

`GET /api/health` remains a lightweight Vercel function check; it does not verify Formspree delivery.

## Assets and motion

The build converts the 2.06 MB source portrait into 256 px and 512 px WebP files (about 8 KB and 24 KB in the current build) and generates a roughly 100 KB social preview PNG. The hero portrait has explicit intrinsic dimensions and high fetch priority; the below-the-fold location flag is dimensioned and lazy-loaded. There are no video assets or embedded third-party frames. Reduced-motion preferences are respected by the page styles and browser interactions.

## Retiring an old hosted copy

First attach and verify the production domain on Vercel. If an old custom domain points to GitHub Pages, move its DNS to Vercel and add it to the Vercel project; configure any legacy-path redirects in Vercel after confirming their destinations. If the old URL is a `github.io` project subpath, GitHub Pages cannot issue an HTTP 301 for that URL. Disable the old Pages deployment and, if the old URL must remain usable, publish a small redirect/notice page there; it will be a client-side redirect, not a server-side permanent redirect. Keep the old copy until DNS, TLS, canonical tags, and search-console ownership are verified on the primary domain.

## Post-deployment verification

After a production deployment, inspect the canonical and social metadata plus `robots.txt` and `sitemap.xml` at the primary host. Verify a preview deployment serves `Disallow: /` and `noindex, nofollow`. Run Lighthouse and link checking against the production URL:

```sh
npx --yes lighthouse https://fiseha-admas-portfolio.com --only-categories=performance,accessibility,best-practices,seo --output=html
npx --yes linkinator https://fiseha-admas-portfolio.com --recurse --check-externals
```

For contact delivery, run `npm run lint`, `npm test`, `npm run build`, and `npm run check` locally with `FORMSPREE_ENDPOINT` set. In Vercel, verify the exact HTTPS Formspree endpoint is set for the Production (and desired Preview) environment and redeploy after changes. Then submit a test message and confirm the request in browser DevTools, the Formspree submissions dashboard, and the configured inbox. Check DevTools Console/Network for CSP, CORS, or HTTP status details; check Vercel build logs for missing/invalid build-time configuration. There is no contact server function, so Vercel Runtime Logs are not the delivery log.

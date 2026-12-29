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

`npm run lint` syntax-checks JavaScript. This project has no TypeScript compiler or separate typecheck command; portfolio data is documented with JSDoc and validated during builds. `npm run check` validates generated metadata, preview indexing directives, local assets, page landmarks, and contact form configuration.

## Vercel deployment and canonical URL

Connect the repository to Vercel and set **Production Branch** to `main`. Commits merged or pushed to `main` produce production deployments; other branches and pull requests produce preview deployments. Vercel uses `npm run build` and publishes `dist/` as configured in `vercel.json`.

The canonical origin defaults to `https://fiseha-admas-portfolio.com`. The production build can override it with the `SITE_URL` environment variable. To use the configured primary origin:

1. In Vercel, open the project and go to **Settings → Domains**.
2. Add the custom domain and follow Vercel's displayed DNS instructions at your registrar. Wait for Vercel to verify DNS and issue TLS.
3. Set `SITE_URL` to `https://fiseha-admas-portfolio.com` in the Vercel **Production** environment, then redeploy `main`.
4. Confirm the canonical link, Open Graph URLs, `robots.txt`, and `sitemap.xml` all use that origin.

`.env.example` lists supported variables. Vercel supplies `VERCEL_ENV` automatically. Preview/development builds emit `noindex, nofollow` metadata and a `robots.txt` that disallows crawling; they keep the production origin as canonical. Do not set `SITE_URL` to a preview hostname.

The build reads `SITE_URL` and falls back to `siteConfig.productionOrigin` in `src/domain/portfolio-data.js`. Vercel's `redirects` configuration permanently forwards requests for the existing production `*.vercel.app` host, including their paths, to the custom domain; preview hosts are not redirected.

## Routing and search/social metadata

This is one server-rendered static HTML document, not a client-only SPA. Its section navigation uses hash URLs (`/#about`, `/#education`, `/#skills`, and `/#direct-message`); refreshing those URLs requests `/` and the browser restores the fragment. There are no `/projects/:slug` or other path-based pages in this repository. Vercel deliberately has no catch-all SPA rewrite: rewriting unknown paths to the home page would return unrelated content with a homepage canonical URL instead of a real project page. Add verified project content and generate actual static routes before publishing project URLs.

The single page includes canonical, description, Open Graph, Twitter, and JSON-LD `Person` metadata at build time. The build creates a default 1200 x 630 `og-image.png`, and generates `robots.txt` and `sitemap.xml` for the canonical origin. `portfolioContent.lastUpdated` in `src/domain/portfolio-data.js` is the source for the page's last-updated metadata and sitemap `lastmod`. Projects and metrics are intentionally empty until verified data is available.

Because there is one static route, metadata is page-level rather than per-route. Search/social crawlers receive the rendered HTML and metadata without running JavaScript; there is no client-side head-management SEO trade-off for current sections. This does not produce unique metadata for hypothetical project routes.

## Content data

`src/domain/portfolio-data.js` contains JSDoc types, site configuration, an ISO `lastUpdated` date, and validated project/metric arrays. Add only projects with descriptions, roles, technologies, and real HTTPS links; add metrics only with a source/context. The builder rejects malformed entries rather than generating fake project data. No CMS is configured.

## Contact API

The form submits JSON to `POST /api/contact`; `GET /api/health` is a lightweight health check. The contact function trims and validates fields, checks same-origin requests, caps request bodies at 24 KiB, silently discards honeypot submissions, and limits each IP to 5 requests per 10 minutes with Upstash Redis. Resend sends messages to the configured inbox and uses the visitor's address as `reply-to`. Configure these server-only variables; none are included in browser assets:

- `RESEND_API_KEY`: Resend API key.
- `CONTACT_TO_EMAIL`: inbox that receives contact messages.
- `CONTACT_FROM_EMAIL`: sender address/domain verified in Resend.
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`: Upstash Redis REST credentials.

### Local development

1. Copy `.env.example` to `.env.local` and fill in the Resend and Upstash values. Use a Resend-verified sender address.
2. Install the Vercel CLI if needed (`npm install --global vercel`), then start the static site and API together:

   ```sh
   vercel dev
   ```

3. Check the health endpoint and submit a test message (replace the origin if using a different local port):

   ```sh
   curl.exe http://localhost:3000/api/health
   curl.exe -X POST http://localhost:3000/api/contact `
     -H "Origin: http://localhost:3000" `
     -H "Content-Type: application/json" `
     -d '{"name":"Ada Example","email":"ada@example.com","subject":"Project inquiry","message":"I would like to discuss a project."}'
   ```

   To test the optional subject, omit it from the JSON body. Avoid using real visitor data in development.

### Vercel deployment

1. Create an Upstash Redis database and a Resend account; verify the sending domain/address in Resend.
2. In Vercel, open **Project → Settings → Environment Variables** and add `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN` for Production and any Preview/Development environments that should send mail.
3. Redeploy so the function receives the variables, then verify `GET /api/health` and submit a test message from the deployed site.

`.env.local` is ignored by git. Keep API keys and Redis tokens out of client-side variables and never commit populated environment files.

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

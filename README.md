# Fiseha Admas portfolio

This repository is a static HTML portfolio, not a React/Next.js app or a client-side router. `index.html` is the pre-rendered page, `src/client/` contains browser ES modules, `src/domain/` contains JSDoc-typed site/content data and contact validation, and `src/services/` contains the Formspree adapter. The Node build writes the deployable site to `dist/`; there is no server/API route.

## Local build and checks

Requires Node.js 20.9 or newer:

```sh
npm ci
npm run lint
npm test
npm run build
npm run check
```

`npm run lint` syntax-checks JavaScript. This project has no TypeScript compiler or separate typecheck command; portfolio data is documented with JSDoc and validated during builds. `npm run check` validates generated metadata, preview indexing directives, local assets, page landmarks, and configured/unconfigured contact-form output.

## Vercel deployment and canonical URL

Connect the repository to Vercel and set **Production Branch** to `main`. Commits merged or pushed to `main` produce production deployments; other branches and pull requests produce preview deployments. Vercel uses `npm run build` and publishes `dist/` as configured in `vercel.json`.

The canonical origin defaults to `https://fiseha-admas-portfolio-c8s8.vercel.app`. To use another primary origin:

1. In Vercel, open the project and go to **Settings → Domains**.
2. Add the custom domain and follow Vercel's displayed DNS instructions at your registrar. Wait for Vercel to verify DNS and issue TLS.
3. Set `SITE_URL` to the verified HTTPS origin in the Vercel **Production** environment, then redeploy `main`.
4. Confirm the canonical link, Open Graph URLs, `robots.txt`, and `sitemap.xml` all use that origin.

`.env.example` lists supported variables. Vercel supplies `VERCEL_ENV` automatically. Preview/development builds emit `noindex, nofollow` metadata and a `robots.txt` that disallows crawling; they keep the production origin as canonical. Do not set `SITE_URL` to a preview hostname.

The build accepts `SITE_URL` first, with `NEXT_PUBLIC_SITE_URL` and `VITE_SITE_URL` retained as compatibility fallbacks. If none are set, `siteConfig.productionOrigin` is used.

## Routing and search/social metadata

This is one server-rendered static HTML document, not a client-only SPA. Its section navigation uses hash URLs (`/#about`, `/#education`, `/#skills`, and `/#direct-message`); refreshing those URLs requests `/` and the browser restores the fragment. There are no `/projects/:slug` or other path-based pages in this repository. Vercel deliberately has no catch-all SPA rewrite: rewriting unknown paths to the home page would return unrelated content with a homepage canonical URL instead of a real project page. Add verified project content and generate actual static routes before publishing project URLs.

The single page includes canonical, description, Open Graph, and Twitter metadata at build time. The build creates a default 1200 x 630 `og-image.png`, and generates `robots.txt` and `sitemap.xml` for the canonical origin. `portfolioContent.lastUpdated` in `src/domain/portfolio-data.js` is the source for the page's last-updated metadata and sitemap `lastmod`. Projects and metrics are intentionally empty until verified data is available.

Because there is one static route, metadata is page-level rather than per-route. Search/social crawlers receive the rendered HTML and metadata without running JavaScript; there is no client-side head-management SEO trade-off for current sections. This does not produce unique metadata for hypothetical project routes.

## Content data

`src/domain/portfolio-data.js` contains JSDoc types, site configuration, an ISO `lastUpdated` date, and validated project/metric arrays. Add only projects with descriptions, roles, technologies, and real HTTPS links; add metrics only with a source/context. The builder rejects malformed entries rather than generating fake project data. No CMS is configured.

## Contact form

The static form currently posts to the existing Formspree endpoint. Set `FORM_ENDPOINT` in Vercel to override it with another HTTPS Formspree endpoint. Leave it unset to preserve the existing endpoint. Set it to an empty value to disable submission; the build displays a fallback linking to the existing GitHub and LinkedIn profiles, and the submit control is disabled.

The client form validates fields and reports loading, success, and provider/network errors. This is not a private backend: form submissions go directly from the browser to Formspree, and the public endpoint can be discovered. The browser validation and honeypot are not server-side abuse protection. Enable provider-side spam controls; request logging, durable delivery, server-side rate limiting, and private endpoint secrets require a backend/API that this static project does not have.

## Assets and motion

The build converts the 2.06 MB source portrait into 256 px and 512 px WebP files (about 8 KB and 24 KB in the current build) and generates a roughly 100 KB social preview PNG. The hero portrait has explicit intrinsic dimensions and high fetch priority; the below-the-fold location flag is dimensioned and lazy-loaded. There are no video assets or embedded third-party frames. Reduced-motion preferences are respected by the page styles and browser interactions.

## Retiring an old hosted copy

First attach and verify the production domain on Vercel. If an old custom domain points to GitHub Pages, move its DNS to Vercel and add it to the Vercel project; configure any legacy-path redirects in Vercel after confirming their destinations. If the old URL is a `github.io` project subpath, GitHub Pages cannot issue an HTTP 301 for that URL. Disable the old Pages deployment and, if the old URL must remain usable, publish a small redirect/notice page there; it will be a client-side redirect, not a server-side permanent redirect. Keep the old copy until DNS, TLS, canonical tags, and search-console ownership are verified on the primary domain.

## Post-deployment verification

After a production deployment, inspect the canonical and social metadata plus `robots.txt` and `sitemap.xml` at the primary host. Verify a preview deployment serves `Disallow: /` and `noindex, nofollow`. Run Lighthouse and link checking against the production URL:

```sh
npx --yes lighthouse https://fiseha-admas-portfolio-c8s8.vercel.app --only-categories=performance,accessibility,best-practices,seo --output=html
npx --yes linkinator https://fiseha-admas-portfolio-c8s8.vercel.app --recurse --check-externals
```

# Fiseha Admas portfolio

This is a static HTML portfolio built from `index.html` and browser ES modules in `src/`. UI state and interactions live in `src/client/`, contact DTO validation and portfolio content in `src/domain/`, and the Formspree adapter in `src/services/`. There is no application server, API route, or persistence layer.

Build and verify with Node.js 20.9 or newer:

```sh
npm ci
npm run build
npm run check
npm run lint
npm test
```

The deployable site is written to `dist/`. Vercel is configured to run this build and publish that directory. Set `SITE_URL` in the Vercel Production environment to the site's primary HTTPS origin (for example, `https://portfolio.example.com`) and redeploy. `NEXT_PUBLIC_SITE_URL` and `VITE_SITE_URL` are accepted as fallbacks for compatible deployment environments; `SITE_URL` takes precedence. If none is set, the existing Vercel URL is used.

The build generates responsive WebP portrait variants and the 1200 x 630 PNG social preview, copies browser modules into `dist/assets/js/`, and writes the configured site origin into canonical/social metadata, `robots.txt`, and `sitemap.xml`. First-party images and modules are grouped under `dist/assets/` for caching. `npm run check` verifies generated links, SEO URLs, page landmarks, and required files; `npm run lint` syntax-checks first-party JavaScript; `npm test` tests contact validation and the Formspree adapter.

The contact form validates in the browser and posts to Formspree with a request timeout. Browser validation and a honeypot are not server-side abuse protection. Rate limiting, private request logging, request IDs, and durable delivery require an API/backend and are not available in this static site. Configure provider-side abuse controls until a backend is introduced. Vercel supplies static compression and entity tags; the Vercel configuration applies security headers site-wide and a one-day revalidation window to generated assets.

After deployment, run a Lighthouse audit and check local plus external links:

```sh
npx --yes lighthouse https://fiseha-admas-portfolio-c8s8.vercel.app --only-categories=performance,accessibility,best-practices,seo --output=html --view
npx --yes linkinator https://fiseha-admas-portfolio-c8s8.vercel.app --recurse --check-externals
```

To consolidate the former GitHub Pages URL, configure a permanent redirect at that old host or in the old Pages project. A Vercel deployment cannot redirect traffic that still resolves directly to GitHub Pages. Replace the fallback site URL and the legacy deployment only after the custom domain is active and verified.

There is no project/case-study data in the source content yet. Add only verified project descriptions, architecture decisions, and outcome metrics; do not publish placeholder metrics.

import { access, readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { portfolioContent, siteConfig, validatePortfolioContent } from "../src/domain/portfolio-data.js";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDirectory = path.join(projectRoot, "dist");
validatePortfolioContent();
const html = await readFile(path.join(outputDirectory, "index.html"), "utf8");
const siteUrl = new URL(html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1] ?? "");
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
const robots = await readFile(path.join(outputDirectory, "robots.txt"), "utf8");
const sitemap = await readFile(path.join(outputDirectory, "sitemap.xml"), "utf8");
const vercelConfig = JSON.parse(await readFile(path.join(projectRoot, "vercel.json"), "utf8"));
const noIndexDeployment =
  process.env.VERCEL_ENV !== undefined && process.env.VERCEL_ENV !== "production";
const references = [...html.matchAll(/\b(src|href|srcset)\s*=\s*"([^"]+)"/gi)];
const missing = [];
let checked = 0;
const escapeHtml = (value) => value
  .replaceAll("&", "&amp;")
  .replaceAll('"', "&quot;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;");

if (html.match(/<meta name="description" content="([^"]+)"/i)?.[1] !== siteConfig.description) {
  missing.push("Page description does not match site configuration");
}
if (html.match(/<title>([^<]+)<\/title>/i)?.[1] !== escapeHtml(siteConfig.title)) {
  missing.push("Page title does not match site configuration");
}
if (html.match(/<meta name="portfolio:last-updated" content="([^"]+)"/i)?.[1] !== portfolioContent.lastUpdated) {
  missing.push("Page last-updated metadata does not match portfolio content");
}
if (html.match(/<meta name="robots" content="([^"]+)"/i)?.[1] !== (noIndexDeployment ? "noindex, nofollow" : "index, follow")) {
  missing.push("Robots metadata does not match the deployment environment");
}
if (!html.includes(`<meta property="og:url" content="${siteUrl.origin}/">`)) {
  missing.push("Open Graph URL does not match the canonical site origin");
}
if (!html.includes(`<meta property="og:title" content="${escapeHtml(siteConfig.title)}">`)) {
  missing.push("Open Graph title does not match site configuration");
}
if (!html.includes(`<meta property="og:description" content="${siteConfig.description}">`)) {
  missing.push("Open Graph description does not match site configuration");
}
if (!html.includes(`<meta property="og:image" content="${siteUrl.origin}/assets/images/og-image.png">`)) {
  missing.push("Open Graph image does not match the canonical site origin");
}
if (!html.includes('<meta name="twitter:card" content="summary_large_image">')) {
  missing.push("Missing large-image Twitter card metadata");
}
if (!html.includes(`<meta name="twitter:title" content="${escapeHtml(siteConfig.title)}">`)) {
  missing.push("Twitter title does not match site configuration");
}
if (!html.includes(`<meta name="twitter:description" content="${siteConfig.description}">`)) {
  missing.push("Twitter description does not match site configuration");
}
if (!html.includes(`<meta name="twitter:image" content="${siteUrl.origin}/assets/images/og-image.png">`)) {
  missing.push("Twitter image does not match the canonical site origin");
}
if (noIndexDeployment) {
  if (!robots.includes("Disallow: /") || robots.includes("Sitemap:")) {
    missing.push("Non-production robots.txt must disallow crawling without publishing a sitemap");
  }
} else if (!robots.includes(`Sitemap: ${siteUrl.origin}/sitemap.xml`)) {
  missing.push("robots.txt sitemap does not match the canonical site origin");
}
if (!sitemap.includes(`<loc>${siteUrl.origin}/</loc>`)) {
  missing.push("sitemap.xml does not contain the canonical site URL");
}
if (!sitemap.includes(`<lastmod>${portfolioContent.lastUpdated}</lastmod>`)) {
  missing.push("sitemap.xml lastmod does not match portfolio content");
}
if (html.includes("__SITE_") || html.includes("__CONTENT_") || html.includes("__PERSON_SCHEMA__")) {
  missing.push("Unresolved build-time placeholder in generated HTML");
}
const sectionOrder = ["home", "about", "education", "skills", "projects", "contact"];
const sectionPositions = sectionOrder.map((id) =>
  html.indexOf(`<section${id === "home" ? " class=" : ` id="${id}"`}`),
);
if (sectionPositions.some((position) => position < 0) || sectionPositions.some(
  (position, index) => index > 0 && position <= sectionPositions[index - 1],
)) {
  missing.push("Main page sections must exist in Home, About, Education, Skills, Projects, Contact order");
}
if (!html.includes(`<h3>${portfolioContent.projects[0]?.name}</h3>`)) {
  missing.push("Generated Projects section must include the verified portfolio project");
}
for (const section of sectionOrder) {
  if (!new RegExp(`href="#${section}"`).test(html)) {
    missing.push(`Missing navigation link for ${section}`);
  }
}
const personSchemaContent = html.match(
  /<script type="application\/ld\+json">([\s\S]*?)<\/script>/i,
)?.[1];
let personSchema;
try {
  personSchema = JSON.parse(personSchemaContent ?? "");
} catch {
  missing.push("Person JSON-LD schema is missing or invalid JSON");
}
if (
  personSchema &&
  (
    personSchema["@context"] !== "https://schema.org" ||
    personSchema["@type"] !== "Person" ||
    personSchema.name !== siteConfig.name ||
    personSchema.url !== `${siteUrl.origin}/` ||
    personSchema.jobTitle !== siteConfig.role ||
    personSchema.description !== siteConfig.description
  )
) {
  missing.push("Person JSON-LD schema does not match site configuration");
}
const contactForm = html.match(/<form\b[^>]*id="contactForm"[^>]*>/i)?.[0] ?? "";
const contactFormMarkup = html.match(
  /<form\b[^>]*id="contactForm"[^>]*>[\s\S]*?<\/form>/i,
)?.[0] ?? contactForm;
const contactEndpoint = contactForm.match(/\baction="([^"]+)"/i)?.[1];
const contactMethod = contactForm.match(/\bmethod="([^"]+)"/i)?.[1]?.toUpperCase();
let hasValidFormspreeEndpoint = false;
try {
  const endpoint = new URL(contactEndpoint);
  hasValidFormspreeEndpoint =
    endpoint.protocol === "https:" &&
    endpoint.hostname === "formspree.io" &&
    /^\/f\/[^/]+$/.test(endpoint.pathname);
} catch {
  hasValidFormspreeEndpoint = false;
}
if (
  !hasValidFormspreeEndpoint ||
  contactMethod !== "POST" ||
  !html.includes('name="_gotcha"')
) {
  missing.push("Contact form must POST to a valid Formspree endpoint and include its honeypot");
}
for (const field of ["name", "email", "subject", "message"]) {
  if (!new RegExp(`<label\\b[^>]*\\bfor="${field}"`, "i").test(html)) {
    missing.push(`Contact field ${field} is missing an associated label`);
  }
}
for (const field of ["name", "email", "subject", "message"]) {
  if (!new RegExp(`<[^>]+\\bname="${field}"`, "i").test(contactFormMarkup)) {
    missing.push(`Contact form is missing the ${field} submission field`);
  }
}
const headingLevels = [...html.matchAll(/<h([1-6])\b/gi)].map((match) => Number(match[1]));
if (headingLevels.filter((level) => level === 1).length !== 1) {
  missing.push("Expected exactly one page-level h1");
}
if (headingLevels.some((level, index) => index > 0 && level > headingLevels[index - 1] + 1)) {
  missing.push("Heading levels must not skip levels");
}
if (!/<a\b[^>]*class="skip-link"[^>]*href="#content"/i.test(html)) missing.push("Missing skip-to-content link");
if (!/<main\b[^>]*id="content"/i.test(html)) missing.push("Missing main landmark");
if (!/<nav\b[^>]*aria-label=/i.test(html)) missing.push("Missing labeled navigation landmark");
if (!/<header\b/i.test(html) || !/<footer\b/i.test(html)) missing.push("Missing header or footer landmark");
const contentSecurityPolicy = vercelConfig.headers
  ?.flatMap((rule) => rule.headers ?? [])
  .find((header) => header.key === "Content-Security-Policy")?.value ?? "";
const hasRootAliasRedirect = vercelConfig.redirects?.some((redirect) =>
  redirect.source === "/" &&
  redirect.destination === `${siteConfig.productionOrigin}/` &&
  redirect.permanent === true &&
  redirect.has?.some((condition) =>
    condition.type === "host" &&
    condition.value === "fiseha-admas-portfolio-c8s8.vercel.app",
  ),
);
if (!hasRootAliasRedirect) {
  missing.push("The Vercel deployment alias root must redirect to the canonical production origin");
}
if (
  !contentSecurityPolicy.includes("connect-src 'self' https://formspree.io") ||
  !contentSecurityPolicy.includes("form-action 'self' https://formspree.io")
) {
  missing.push("CSP must allow Formspree AJAX and native form submissions");
}
if (!/<script\s+type="module"\s+src="\/assets\/js\/client\/main\.js"><\/script>/i.test(html)) {
  missing.push("Missing browser module entrypoint");
}
if ([...html.matchAll(/<script\b/gi)].length !== 2) {
  missing.push("Unexpected inline or duplicate page scripts");
}

for (const [, attribute, value] of references) {
  const candidates = attribute.toLowerCase() === "srcset"
    ? value.split(",").map((candidate) => candidate.trim().split(/\s+/)[0])
    : [value];

  for (const candidate of candidates) {
    if (candidate.startsWith("#")) {
      if (!ids.has(decodeURIComponent(candidate.slice(1)))) missing.push(`Missing in-page target: ${candidate}`);
      continue;
    }

    let url;
    try {
      url = new URL(candidate, siteUrl);
    } catch {
      continue;
    }

    if (url.origin !== siteUrl.origin || !["http:", "https:"].includes(url.protocol)) continue;
    const relativePath = decodeURIComponent(url.pathname.replace(/^\/+/, ""));
    if (!relativePath) continue;
    checked += 1;
    try {
      await access(path.join(outputDirectory, relativePath));
    } catch {
      missing.push(`Missing local asset: ${url.pathname}`);
    }
  }
}

for (const [, image] of html.matchAll(/<img\b([^>]*)>/gi)) {
  for (const attribute of ["alt", "width", "height"]) {
    if (!new RegExp(`\\b${attribute}=`, "i").test(image)) {
      missing.push(`Image is missing required ${attribute} attribute`);
    }
  }
}

for (const [, anchor] of html.matchAll(/<a\b([^>]*)>/gi)) {
  const href = anchor.match(/\bhref="([^"]*)"/i)?.[1];
  if (href === undefined) missing.push("Anchor is missing an href");
  else if (href === "" || href === "#") missing.push("Link has an empty or placeholder href");
  const target = anchor.match(/\btarget="([^"]+)"/i)?.[1];
  const rel = anchor.match(/\brel="([^"]+)"/i)?.[1]?.split(/\s+/) ?? [];
  if (target === "_blank" && (!rel.includes("noopener") || !rel.includes("noreferrer"))) {
    missing.push("External target=_blank link is missing rel=noopener noreferrer");
  }
}

for (const requiredFile of [
  "robots.txt",
  "sitemap.xml",
  "assets/images/favicon.svg",
  "assets/images/og-image.png",
  "assets/images/profile-256.webp",
  "assets/images/profile-512.webp",
  "assets/css/editorial-layout.css",
  "assets/js/client/main.js",
  "assets/js/domain/contact-validation.js",
  "assets/js/services/contact-service.js",
]) {
  try {
    await access(path.join(outputDirectory, requiredFile));
  } catch {
    missing.push(`Missing required output: ${requiredFile}`);
  }
}
for (const width of [256, 512]) {
  const image = await sharp(path.join(outputDirectory, "assets", "images", `profile-${width}.webp`)).metadata();
  if (image.width !== width || image.height !== width) {
    missing.push(`Generated profile image must be ${width} x ${width} pixels`);
  }
}

if ([html, robots, sitemap].some((content) => content.includes("__SITE_URL__"))) {
  missing.push("Unresolved site URL placeholder in generated SEO files");
}
if (/https?:\/\/[^/"'\s]+\.vercel\.app(?:\/|["'\s])/i.test(`${html}\n${robots}\n${sitemap}`)) {
  missing.push("Generated SEO output contains a Vercel deployment URL");
}
const outputFiles = await readdir(outputDirectory);
if (missing.length) {
  console.error(missing.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Checked ${checked} local assets, external-link attributes, SEO URLs, and ${outputFiles.length} generated files.`);
}

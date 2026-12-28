import { access, readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDirectory = path.join(projectRoot, "dist");
const html = await readFile(path.join(outputDirectory, "index.html"), "utf8");
const siteUrl = new URL(html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1] ?? "");
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
const robots = await readFile(path.join(outputDirectory, "robots.txt"), "utf8");
const sitemap = await readFile(path.join(outputDirectory, "sitemap.xml"), "utf8");
const references = [...html.matchAll(/\b(src|href|srcset)\s*=\s*"([^"]+)"/gi)];
const missing = [];
let checked = 0;

if (!html.includes(`<meta property="og:url" content="${siteUrl.origin}/">`)) {
  missing.push("Open Graph URL does not match the canonical site origin");
}
if (!html.includes(`<meta property="og:image" content="${siteUrl.origin}/assets/images/og-image.png">`)) {
  missing.push("Open Graph image does not match the canonical site origin");
}
if (!html.includes(`<meta name="twitter:image" content="${siteUrl.origin}/assets/images/og-image.png">`)) {
  missing.push("Twitter image does not match the canonical site origin");
}
if (!robots.includes(`Sitemap: ${siteUrl.origin}/sitemap.xml`)) {
  missing.push("robots.txt sitemap does not match the canonical site origin");
}
if (!sitemap.includes(`<loc>${siteUrl.origin}/</loc>`)) {
  missing.push("sitemap.xml does not contain the canonical site URL");
}
if ([...html.matchAll(/<h1\b/gi)].length !== 1) missing.push("Expected exactly one page-level h1");
if (!/<a\b[^>]*class="skip-link"[^>]*href="#content"/i.test(html)) missing.push("Missing skip-to-content link");
if (!/<main\b[^>]*id="content"/i.test(html)) missing.push("Missing main landmark");
if (!/<nav\b[^>]*aria-label=/i.test(html)) missing.push("Missing labeled navigation landmark");
if (!/<header\b/i.test(html) || !/<footer\b/i.test(html)) missing.push("Missing header or footer landmark");
if (!/<script\s+type="module"\s+src="\/assets\/js\/client\/main\.js"><\/script>/i.test(html)) {
  missing.push("Missing browser module entrypoint");
}
if ([...html.matchAll(/<script\b/gi)].length !== 1) missing.push("Unexpected inline or duplicate page scripts");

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

if ([html, robots, sitemap].some((content) => content.includes("__SITE_URL__"))) {
  missing.push("Unresolved site URL placeholder in generated SEO files");
}
const outputFiles = await readdir(outputDirectory);
if (missing.length) {
  console.error(missing.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Checked ${checked} local assets, external-link attributes, SEO URLs, and ${outputFiles.length} generated files.`);
}

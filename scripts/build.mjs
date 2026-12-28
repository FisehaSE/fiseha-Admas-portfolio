import { copyFile, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDirectory = path.join(projectRoot, "dist");
const defaultSiteUrl = "https://fiseha-admas-portfolio-c8s8.vercel.app";
const configuredSiteUrl =
  process.env.SITE_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.VITE_SITE_URL ||
  defaultSiteUrl;

let siteUrl;
try {
  const parsedUrl = new URL(configuredSiteUrl);
  if (
    !["http:", "https:"].includes(parsedUrl.protocol) ||
    parsedUrl.pathname !== "/" ||
    parsedUrl.search ||
    parsedUrl.hash
  ) {
    throw new Error();
  }
  siteUrl = parsedUrl.origin;
} catch {
  throw new Error("Set SITE_URL to an absolute http(s) origin, for example https://portfolio.example.com");
}

async function copyJavaScriptModules(sourceDirectory, destinationDirectory) {
  await mkdir(destinationDirectory, { recursive: true });
  const entries = await readdir(sourceDirectory, { withFileTypes: true });

  for (const entry of entries) {
    const sourcePath = path.join(sourceDirectory, entry.name);
    const destinationPath = path.join(destinationDirectory, entry.name);
    if (entry.isDirectory()) {
      await copyJavaScriptModules(sourcePath, destinationPath);
    } else if (entry.isFile() && entry.name.endsWith(".js") && !entry.name.endsWith(".test.js")) {
      await copyFile(sourcePath, destinationPath);
    }
  }
}

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });

const filesToPublish = ["index.html", "robots.txt", "sitemap.xml"];
for (const file of filesToPublish) {
  const sourcePath = path.join(projectRoot, file);
  const destinationPath = path.join(outputDirectory, file);
  if (file.endsWith(".html") || file.endsWith(".txt") || file.endsWith(".xml")) {
    const content = await readFile(sourcePath, "utf8");
    await writeFile(destinationPath, content.replaceAll("__SITE_URL__", siteUrl));
  } else {
    await copyFile(sourcePath, destinationPath);
  }
}

const imageDirectory = path.join(outputDirectory, "assets", "images");
await mkdir(imageDirectory, { recursive: true });
await Promise.all(
  ["ethiopia.png", "favicon.svg"].map((file) =>
    copyFile(path.join(projectRoot, file), path.join(imageDirectory, file)),
  ),
);

const sourcePortrait = path.join(projectRoot, "profile-new.png");
for (const width of [256, 512]) {
  await sharp(sourcePortrait)
    .rotate()
    .resize(width, width, { fit: "cover", position: "centre" })
    .webp({ quality: 82, effort: 5 })
    .toFile(path.join(imageDirectory, `profile-${width}.webp`));
}

const socialPreview = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="background" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#07111f"/>
      <stop offset="1" stop-color="#10253a"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#64ffda"/>
      <stop offset="1" stop-color="#a3e635"/>
    </linearGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M48 0H0V48" fill="none" stroke="#94a3b8" stroke-opacity=".08"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="url(#background)"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <circle cx="1050" cy="100" r="230" fill="#64ffda" fill-opacity=".06"/>
  <circle cx="1080" cy="90" r="155" fill="none" stroke="#64ffda" stroke-opacity=".18" stroke-width="2"/>
  <path d="M80 120h84" stroke="url(#accent)" stroke-width="8" stroke-linecap="round"/>
  <text x="80" y="292" fill="#f8fafc" font-family="Arial, sans-serif" font-size="72" font-weight="700">Fiseha Admas</text>
  <text x="84" y="365" fill="#cbd5e1" font-family="Arial, sans-serif" font-size="30" letter-spacing="3">FULL-STACK DEVELOPER</text>
  <text x="84" y="412" fill="#cbd5e1" font-family="Arial, sans-serif" font-size="25">Backend systems · APIs · Modern web experiences</text>
  <rect x="84" y="486" width="420" height="3" rx="2" fill="url(#accent)"/>
  <text x="84" y="540" fill="#94a3b8" font-family="Arial, sans-serif" font-size="20">${siteUrl.replace(/^https?:\/\//, "")}</text>
</svg>`;

await sharp(Buffer.from(socialPreview))
  .png({ compressionLevel: 9 })
  .toFile(path.join(imageDirectory, "og-image.png"));

await copyJavaScriptModules(
  path.join(projectRoot, "src"),
  path.join(outputDirectory, "assets", "js"),
);
const stylesheetDirectory = path.join(outputDirectory, "assets", "css");
await mkdir(stylesheetDirectory, { recursive: true });
await copyFile(
  path.join(projectRoot, "src", "client", "editorial-layout.css"),
  path.join(stylesheetDirectory, "editorial-layout.css"),
);
console.log(`Built static site for ${siteUrl} in dist/`);

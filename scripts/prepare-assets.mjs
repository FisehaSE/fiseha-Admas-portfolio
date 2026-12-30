import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourcePortrait = path.join(projectRoot, "public/images/profile-new.png");

await Promise.all([256, 512].map((width) =>
  sharp(sourcePortrait)
    .rotate()
    .resize(width, width, { fit: "cover", position: "centre" })
    .webp({ quality: 82, effort: 5 })
    .toFile(path.join(projectRoot, `public/images/profile-${width}.webp`)),
));

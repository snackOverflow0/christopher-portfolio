// Makes the smaller copies of every picture that phones and thumbnails load (name-400.webp and
// name-800.webp) and notes each picture's size in src/data/image-sizes.json.
// Run after adding or changing a picture: npm run images
import { readdirSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import sharp from "sharp";

const COPY = /-(400|800)\.webp$/;
const sizes = {};
for (const folder of ["public/images", "public/projects"]) {
  const files = readdirSync(folder, { recursive: true }).filter((f) => f.endsWith(".webp") && !COPY.test(f)).sort();
  for (const f of files) {
    const file = join(folder, f);
    const { width, height } = await sharp(file).metadata();
    sizes["/" + relative("public", file).split(sep).join("/")] = [width, height];
    for (const w of [400, 800]) {
      if (width > w) await sharp(file).resize(w).webp({ quality: 76 }).toFile(file.replace(/\.webp$/, `-${w}.webp`));
    }
  }
}
writeFileSync("src/data/image-sizes.json", JSON.stringify(sizes, null, 1) + "\n");
console.log(`images: ${Object.keys(sizes).length} pictures`);

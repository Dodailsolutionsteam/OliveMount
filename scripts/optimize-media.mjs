import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = 'd:/projects/olivemount/public/media/migrated';
const MAX_OPTIMIZE = 120;

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      files.push(...(await walk(full)));
    } else if (/\.(jpe?g|png)$/i.test(e.name) && !/-\d+x\d+\./.test(e.name)) {
      files.push(full);
    }
  }
  return files;
}

async function main() {
  const files = (await walk(ROOT)).slice(0, MAX_OPTIMIZE);
  let converted = 0;
  for (const f of files) {
    const webp = f.replace(/\.(jpe?g|png)$/i, '.webp');
    const avif = f.replace(/\.(jpe?g|png)$/i, '.avif');
    try {
      try {
        await fs.access(webp);
      } catch {
        await sharp(f).webp({ quality: 82 }).toFile(webp);
      }
      try {
        await fs.access(avif);
      } catch {
        await sharp(f).avif({ quality: 65 }).toFile(avif);
      }
      converted++;
    } catch {}
  }
  console.log(`Optimized ${converted} migrated images to WebP + AVIF while preserving originals.`);
}

main();

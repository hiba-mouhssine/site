import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const FOLDERS = [
  { dir: path.resolve(process.cwd(), 'images_articles'), maxDim: 900, quality: 82 },
  { dir: path.resolve(process.cwd(), 'images_articles_v2'), maxDim: 900, quality: 82 },
  { dir: path.resolve(process.cwd(), 'images_services', 'images_services'), maxDim: 900, quality: 82 },
];

const SINGLE_FILES = [
  { file: path.resolve(process.cwd(), 'public', 'logo-badrphone.jpg'), maxDim: 256, quality: 85 },
];

let totalBefore = 0;
let totalAfter = 0;
let convertedCount = 0;

async function convertFile(filePath, maxDim, quality) {
  const parsed = path.parse(filePath);
  const outPath = path.join(parsed.dir, `${parsed.name}.webp`);
  const beforeSize = fs.statSync(filePath).size;

  await sharp(filePath)
    .rotate()
    .resize({ width: maxDim, height: maxDim, fit: 'inside', withoutEnlargement: true })
    .webp({ quality, effort: 5 })
    .toFile(outPath);

  const afterSize = fs.statSync(outPath).size;
  totalBefore += beforeSize;
  totalAfter += afterSize;
  convertedCount += 1;

  const pct = (((beforeSize - afterSize) / beforeSize) * 100).toFixed(1);
  console.log(`${path.relative(process.cwd(), outPath)}: ${(beforeSize / 1024).toFixed(1)} KB -> ${(afterSize / 1024).toFixed(1)} KB (-${pct}%)`);
}

for (const folder of FOLDERS) {
  if (!fs.existsSync(folder.dir)) continue;
  const files = fs
    .readdirSync(folder.dir)
    .filter((f) => /\.(png|jpe?g)$/i.test(f));
  for (const f of files) {
    await convertFile(path.join(folder.dir, f), folder.maxDim, folder.quality);
  }
}

for (const item of SINGLE_FILES) {
  if (fs.existsSync(item.file)) {
    await convertFile(item.file, item.maxDim, item.quality);
  }
}

const totalPct = totalBefore > 0 ? (((totalBefore - totalAfter) / totalBefore) * 100).toFixed(1) : '0';
console.log(`\nConverted ${convertedCount} images to WebP: ${(totalBefore / 1048576).toFixed(2)} MB -> ${(totalAfter / 1048576).toFixed(2)} MB (-${totalPct}%)`);


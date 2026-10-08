import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const sourceDirectory = path.join(process.cwd(), "public/images_opt");
const outputDirectory = path.join(sourceDirectory, "generated");
await mkdir(outputDirectory, { recursive: true });
const manifest = {};
let originalBytes = 0;
let optimizedBytes = 0;

// Process sequentially to bound memory; originals are never overwritten.
for (const filename of (await readdir(sourceDirectory)).sort()) {
  if (!/\.(png|jpe?g|webp|avif)$/i.test(filename)) continue;
  const source = await readFile(path.join(sourceDirectory, filename));
  const hash = createHash("sha256").update(source).update("webp-85-1920-v1").digest("hex").slice(0, 12);
  const outputName = `${filename}-${hash}.webp`;
  const outputPath = path.join(outputDirectory, outputName);
  let metadata;
  try {
    metadata = await sharp(outputPath).metadata();
  } catch {
    await sharp(source).rotate().resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85, effort: 5 }).toFile(outputPath);
    metadata = await sharp(outputPath).metadata();
  }
  manifest[filename] = { src: `/images_opt/generated/${outputName}`, width: metadata.width, height: metadata.height };
  originalBytes += source.length;
  optimizedBytes += (await stat(outputPath)).size;
}

await writeFile(path.join(process.cwd(), "data/image-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Imágenes: ${Object.keys(manifest).length}; ${(originalBytes / 1024 / 1024).toFixed(2)} MB → ${(optimizedBytes / 1024 / 1024).toFixed(2)} MB. Originales conservados.`);

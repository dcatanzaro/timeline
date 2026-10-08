import manifest from "../data/image-manifest.json";
import type { ImageAsset } from "../types";

const images: Record<string, ImageAsset> = manifest;

export function getImageAsset(filename: string): ImageAsset {
  const asset = images[filename];
  if (!asset) throw new Error(`Imagen sin preparar: ${filename}. Ejecutar pnpm images.`);
  return asset;
}

import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

import { config } from "../config.js";

export const allowedMovieThumbnailMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export type MovieThumbnailMimeType = (typeof allowedMovieThumbnailMimeTypes)[number];

const extensionByMimeType: Record<MovieThumbnailMimeType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function uploadDir(): string {
  return path.resolve(config.movieThumbnailUploadDir);
}

export function normalizeMovieThumbnailMimeType(contentType: string | undefined): MovieThumbnailMimeType | null {
  const mimeType = contentType?.split(";")[0]?.trim().toLowerCase();

  if (!mimeType) return null;

  return allowedMovieThumbnailMimeTypes.includes(mimeType as MovieThumbnailMimeType)
    ? (mimeType as MovieThumbnailMimeType)
    : null;
}

export async function saveMovieThumbnail(
  contents: Buffer,
  mimeType: MovieThumbnailMimeType,
): Promise<{ path: string; sizeBytes: number }> {
  const directory = uploadDir();
  await fs.mkdir(directory, { recursive: true });

  const fileName = `${randomUUID()}.${extensionByMimeType[mimeType]}`;
  const absolutePath = path.join(directory, fileName);
  await fs.writeFile(absolutePath, contents, { flag: "wx" });

  return { path: fileName, sizeBytes: contents.length };
}

export function resolveMovieThumbnailPath(relativePath: string): string | null {
  const directory = uploadDir();
  const resolvedPath = path.resolve(directory, relativePath);
  const relativeToDirectory = path.relative(directory, resolvedPath);

  if (relativeToDirectory.startsWith("..") || path.isAbsolute(relativeToDirectory)) {
    return null;
  }

  return resolvedPath;
}

export async function movieThumbnailExists(relativePath: string): Promise<boolean> {
  const absolutePath = resolveMovieThumbnailPath(relativePath);
  if (!absolutePath) return false;

  try {
    const stat = await fs.stat(absolutePath);
    return stat.isFile();
  } catch {
    return false;
  }
}

export async function deleteMovieThumbnail(relativePath: string | null | undefined): Promise<void> {
  if (!relativePath) return;

  const absolutePath = resolveMovieThumbnailPath(relativePath);
  if (!absolutePath) return;

  await fs.rm(absolutePath, { force: true });
}

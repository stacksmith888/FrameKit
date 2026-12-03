// Unpacks a template bundle (.tgz, POSIX ustar, as apps/docs/src/server/tar.ts writes it).
// Strict on purpose: regular files and folders only, every path inside the target folder, and
// size limits, so a damaged or hostile archive cannot write anywhere else.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { gunzipSync } from "node:zlib";

const BLOCK = 512;
export const MAX_UNPACKED_BYTES = 512 * 1024 * 1024;
export const MAX_ENTRIES = 5000;

export class TarError extends Error {
  override name = "TarError";
}

const text = (b: Buffer, start: number, length: number) => {
  const s = b.subarray(start, start + length);
  const end = s.indexOf(0);
  return s.subarray(0, end === -1 ? s.length : end).toString("utf8");
};

const octal = (b: Buffer, start: number, length: number) => {
  const s = text(b, start, length).trim();
  if (!/^[0-7]*$/.test(s)) throw new TarError("Bad number in the archive.");
  return s ? parseInt(s, 8) : 0;
};

function checksumOk(header: Buffer): boolean {
  let sum = 0;
  for (let i = 0; i < BLOCK; i++) sum += i >= 148 && i < 156 ? 32 : header[i]!;
  return sum === octal(header, 148, 8);
}

/** A safe relative path, or an error. */
function safePath(name: string): string {
  if (
    !name ||
    name.includes("\\") ||
    name.includes("\0") ||
    name.startsWith("/") ||
    /^[A-Za-z]:/.test(name) ||
    name.split("/").some((part) => part === "..")
  ) {
    throw new TarError(`Unsafe path in the archive: ${JSON.stringify(name.slice(0, 80))}`);
  }
  return name.replace(/\/+$/, "");
}

/** Lists the files of a .tgz (path and contents), checking everything. */
export function readTarGz(archive: Buffer): { path: string; data: Buffer }[] {
  let tar: Buffer;
  try {
    tar = gunzipSync(archive, { maxOutputLength: MAX_UNPACKED_BYTES });
  } catch (err) {
    throw new TarError(`The archive is not valid gzip (${(err as Error).message}).`);
  }
  const files: { path: string; data: Buffer }[] = [];
  let offset = 0;
  while (offset + BLOCK <= tar.length) {
    const header = tar.subarray(offset, offset + BLOCK);
    if (header.every((b) => b === 0)) return files;
    if (!checksumOk(header)) throw new TarError("The archive is damaged (header checksum).");
    const prefix = text(header, 345, 155);
    const name = safePath(prefix ? `${prefix}/${text(header, 0, 100)}` : text(header, 0, 100));
    const size = octal(header, 124, 12);
    const type = String.fromCharCode(header[156]!);
    offset += BLOCK;
    if (offset + size > tar.length) throw new TarError("The archive is truncated.");
    if (type === "0" || type === "\0") {
      files.push({ path: name, data: Buffer.from(tar.subarray(offset, offset + size)) });
      if (files.length > MAX_ENTRIES) throw new TarError("The archive has too many files.");
    } else if (type !== "5") {
      throw new TarError(`The archive holds an unsupported entry (type ${JSON.stringify(type)}).`);
    }
    offset += Math.ceil(size / BLOCK) * BLOCK;
  }
  throw new TarError("The archive is truncated (no end marker).");
}

/** Unpacks a .tgz into `dir` (which should be new and empty). */
export function unpackTarGz(archive: Buffer, dir: string): number {
  const root = path.resolve(dir);
  const files = readTarGz(archive);
  for (const file of files) {
    const target = path.resolve(root, file.path);
    if (!target.startsWith(root + path.sep)) throw new TarError(`Unsafe path: ${file.path}`);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, file.data);
  }
  return files.length;
}

// A minimal tar.gz writer (POSIX ustar, regular files only) on Node's zlib, for the template
// bundles the CLI downloads (packages/cli/src/bundle/tar.ts reads them). Entries keep the given
// order and carry fixed owners, modes and dates, so the same files give the same tar.
import { gzipSync } from "node:zlib";

export type TarEntry = { path: string; data: Buffer | string };

const BLOCK = 512;

function field(header: Buffer, offset: number, length: number, value: string) {
  const bytes = Buffer.from(value, "utf8");
  if (bytes.length > length) throw new Error(`tar: "${value}" does not fit in ${length} bytes`);
  bytes.copy(header, offset);
}

const octal = (n: number, length: number) => n.toString(8).padStart(length - 1, "0");

/** Splits a path into ustar's prefix (155 bytes) and name (100 bytes). */
function splitPath(path: string): [prefix: string, name: string] {
  if (Buffer.byteLength(path) <= 100) return ["", path];
  for (let i = path.lastIndexOf("/"); i > 0; i = path.lastIndexOf("/", i - 1)) {
    const prefix = path.slice(0, i);
    const name = path.slice(i + 1);
    if (Buffer.byteLength(prefix) <= 155 && Buffer.byteLength(name) <= 100) return [prefix, name];
  }
  throw new Error(`tar: path too long: ${path}`);
}

function header(path: string, size: number): Buffer {
  const h = Buffer.alloc(BLOCK);
  const [prefix, name] = splitPath(path);
  field(h, 0, 100, name);
  field(h, 100, 8, `${octal(0o644, 8)}\0`);
  field(h, 108, 8, `${octal(0, 8)}\0`);
  field(h, 116, 8, `${octal(0, 8)}\0`);
  field(h, 124, 12, `${octal(size, 12)}\0`);
  field(h, 136, 12, `${octal(0, 12)}\0`);
  h.fill(" ", 148, 156); // checksum counts as spaces
  field(h, 156, 1, "0");
  field(h, 257, 6, "ustar\0");
  field(h, 263, 2, "00");
  field(h, 345, 155, prefix);
  let sum = 0;
  for (const byte of h) sum += byte;
  field(h, 148, 8, `${octal(sum, 7)}\0`);
  return h;
}

export function tarGz(entries: TarEntry[]): Buffer {
  const parts: Buffer[] = [];
  for (const entry of entries) {
    const path = entry.path.replaceAll("\\", "/");
    if (!path || path.startsWith("/") || path.split("/").includes("..")) {
      throw new Error(`tar: unsafe path: ${entry.path}`);
    }
    const data = typeof entry.data === "string" ? Buffer.from(entry.data, "utf8") : entry.data;
    parts.push(header(path, data.length), data);
    const pad = (BLOCK - (data.length % BLOCK)) % BLOCK;
    if (pad) parts.push(Buffer.alloc(pad));
  }
  parts.push(Buffer.alloc(BLOCK * 2));
  return gzipSync(Buffer.concat(parts), { level: 9 });
}

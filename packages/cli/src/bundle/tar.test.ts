import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readTarGz, TarError, unpackTarGz } from "./tar.js";

// The server's writer (apps/docs/src/server/tar.ts): the reader must read what it writes.
const SERVER_TAR = new URL("../../../../apps/docs/src/server/tar.ts", import.meta.url).href;
const { tarGz } = (await import(SERVER_TAR)) as {
  tarGz: (entries: { path: string; data: Buffer | string }[]) => Buffer;
};

/** One raw ustar entry, for archives the server would never write. */
function rawEntry(name: string, type: string, data = Buffer.alloc(0)): Buffer {
  const h = Buffer.alloc(512);
  h.write(name, 0, 100, "utf8");
  h.write("0000644\0", 100);
  h.write(`${data.length.toString(8).padStart(11, "0")}\0`, 124);
  h.fill(" ", 148, 156);
  h.write(type, 156);
  h.write("ustar\0", 257);
  h.write("00", 263);
  let sum = 0;
  for (const b of h) sum += b;
  h.write(`${sum.toString(8).padStart(6, "0")}\0 `, 148);
  const pad = Buffer.alloc((512 - (data.length % 512)) % 512);
  return Buffer.concat([h, data, pad]);
}
const archive = (...entries: Buffer[]) => gzipSync(Buffer.concat([...entries, Buffer.alloc(1024)]));

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(path.join(os.tmpdir(), "framekit-tar-"));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe("tar reader", () => {
  it("unpacks what the server writes, long paths and binary data included", () => {
    const long = `${"a".repeat(80)}/${"b".repeat(60)}/file.js`;
    const binary = Buffer.from([0, 1, 2, 255, 254, 0]);
    const n = unpackTarGz(
      tarGz([
        { path: "index.html", data: "<html></html>" },
        { path: "public/templates/logo.svg", data: "<svg/>" },
        { path: long, data: "x".repeat(1000) },
        { path: "bin.dat", data: binary },
      ]),
      dir,
    );
    expect(n).toBe(4);
    expect(readFileSync(path.join(dir, "index.html"), "utf8")).toBe("<html></html>");
    expect(readFileSync(path.join(dir, "public/templates/logo.svg"), "utf8")).toBe("<svg/>");
    expect(readFileSync(path.join(dir, long), "utf8")).toHaveLength(1000);
    expect(readFileSync(path.join(dir, "bin.dat"))).toEqual(binary);
  });

  it.each([
    ["../escape.txt"],
    ["a/../../escape.txt"],
    ["/etc/passwd"],
    ["C:/Windows/x"],
    ["a\\..\\b"],
  ])("refuses the path %s", (name) => {
    expect(() => readTarGz(archive(rawEntry(name, "0", Buffer.from("x"))))).toThrow(TarError);
  });

  it("refuses links and other special entries", () => {
    expect(() => readTarGz(archive(rawEntry("link", "2")))).toThrow(/unsupported entry/);
    expect(() => readTarGz(archive(rawEntry("hard", "1")))).toThrow(/unsupported entry/);
  });

  it("refuses damaged, truncated and non-gzip archives", () => {
    const good = Buffer.concat([rawEntry("a.txt", "0", Buffer.from("hello")), Buffer.alloc(1024)]);
    const damaged = Buffer.from(good);
    damaged[10] = 0x41; // the name changes, the checksum does not
    expect(() => readTarGz(gzipSync(damaged))).toThrow(/checksum/);
    expect(() => readTarGz(gzipSync(good.subarray(0, 600)))).toThrow(/truncated/);
    expect(() => readTarGz(Buffer.from("not gzip"))).toThrow(/not valid gzip/);
  });
});

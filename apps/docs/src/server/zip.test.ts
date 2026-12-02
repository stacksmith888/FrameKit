import { inflateRawSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { zip } from "./zip";

/** Reads a zip back through its central directory (what unzip tools do). */
function unzip(archive: Buffer): Record<string, string> {
  const end = archive.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  const count = archive.readUInt16LE(end + 10);
  let at = archive.readUInt32LE(end + 16);
  const out: Record<string, string> = {};
  for (let i = 0; i < count; i++) {
    expect(archive.readUInt32LE(at)).toBe(0x02014b50);
    const size = archive.readUInt32LE(at + 20);
    const nameLength = archive.readUInt16LE(at + 28);
    const offset = archive.readUInt32LE(at + 42);
    const name = archive.subarray(at + 46, at + 46 + nameLength).toString("utf8");
    const localName = archive.readUInt16LE(offset + 26);
    const data = archive.subarray(offset + 30 + localName, offset + 30 + localName + size);
    out[name] = inflateRawSync(data).toString("utf8");
    at += 46 + nameLength;
  }
  return out;
}

describe("zip", () => {
  it("round-trips files, including UTF-8 names and empty files", () => {
    const files = {
      "README.md": "# Hi\n",
      "a/b/ç.ts": "export const x = 1;\n".repeat(50),
      "e.txt": "",
    };
    const archive = zip(Object.entries(files).map(([path, data]) => ({ path, data })));
    expect(unzip(archive)).toEqual(files);
  });

  it("is deterministic", () => {
    const entries = [{ path: "x.txt", data: "same" }];
    expect(zip(entries).equals(zip(entries))).toBe(true);
  });
});

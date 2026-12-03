import { describe, expect, it } from "vitest";
import { parseCsv } from "./csv.js";

describe("parseCsv", () => {
  it("reads rows keyed by the header, trimming fields", () => {
    expect(parseCsv("id, name\n1, Ada\n2,Grace\n")).toEqual([
      { id: "1", name: "Ada" },
      { id: "2", name: "Grace" },
    ]);
  });
  it("handles quoted fields, escaped quotes, CRLF and blank lines", () => {
    expect(parseCsv('a,b\r\n"x, y","say ""hi"""\r\n\r\n3,4')).toEqual([
      { a: "x, y", b: 'say "hi"' },
      { a: "3", b: "4" },
    ]);
  });
  it("keeps line breaks inside quotes", () => {
    expect(parseCsv('note\n"two\nlines"\n')).toEqual([{ note: "two\nlines" }]);
  });
  it("skips a byte-order mark and fills missing fields with empty strings", () => {
    expect(parseCsv("﻿a,b,c\n1,2\n")).toEqual([{ a: "1", b: "2", c: "" }]);
  });
  it("returns no rows for an empty file or a header alone", () => {
    expect(parseCsv("")).toEqual([]);
    expect(parseCsv("\n\n")).toEqual([]);
    expect(parseCsv("a,b\n")).toEqual([]);
  });
});

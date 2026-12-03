import { describe, expect, it } from "vitest";
import { checkLicense } from "./license.js";

const KEY = `fk_live_${"a".repeat(10)}${"B".repeat(32)}`;
const api = "https://framekit.test";

const answer = (status: number, body: unknown) => async () =>
  new Response(JSON.stringify(body), { status });

describe("checkLicense", () => {
  it("reads the plan", async () => {
    await expect(
      checkLicense({
        key: KEY,
        api,
        fetch: answer(200, { status: "active", tier: "pro", includes: { templates: true } }),
      }),
    ).resolves.toEqual({ status: "active", tier: "pro", templates: true });
  });

  it("refuses a malformed key without sending it", async () => {
    let sent = false;
    await expect(
      checkLicense({
        key: "sk_live_123",
        api,
        fetch: async () => {
          sent = true;
          return new Response("{}");
        },
      }),
    ).rejects.toMatchObject({ code: "invalid" });
    expect(sent).toBe(false);
  });

  it.each([
    [401, {}, "invalid"],
    [200, { status: "revoked", tier: "pro", includes: { templates: true } }, "revoked"],
    [503, {}, "unavailable"],
  ] as const)("%i %j → %s", async (status, body, code) => {
    await expect(
      checkLicense({ key: KEY, api, fetch: answer(status, body) }),
    ).rejects.toMatchObject({
      code,
    });
  });

  it("treats a network failure as unavailable, without the key in the message", async () => {
    const err = await checkLicense({
      key: KEY,
      api,
      fetch: async () => {
        throw new TypeError(`fetch failed for ${KEY}`);
      },
    }).catch((e: Error) => e);
    expect(err).toMatchObject({ code: "unavailable" });
    expect((err as Error).message).not.toContain(KEY);
  });
});

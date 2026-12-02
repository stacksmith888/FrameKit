import "server-only";
// GitHub access seats. A license whose plan includes templates (Pro, Team) may give read access
// to the private repository to up to `seatLimit` GitHub users: Pro as a repository collaborator,
// Team through the organization team (see server/github.ts). Removing a seat removes access;
// revoking the license removes all of them (server/store/fulfillment.ts).
//
// The seat row is reserved first (in a transaction holding the license row, so two requests
// cannot both take the last seat), then GitHub is called. A failed call leaves the seat marked
// "failed" so the buyer can retry or remove it.
import { and, count, eq, ne } from "drizzle-orm";
import { ENTITLEMENTS } from "@/lib/pricing";
import { getDb, type Db } from "../db";
import { githubSeats, licenses } from "../db/schema";
import { getGitHubAccess, GitHubUserNotFound, githubUsernameSchema } from "../github";
import { errorMessage, log } from "../log";

export type Seat = typeof githubSeats.$inferSelect;

export type SeatErrorCode =
  | "invalid_username"
  | "not_in_plan"
  | "license_inactive"
  | "seat_limit"
  | "user_not_found"
  | "github_unavailable"
  | "not_found";

const MESSAGES: Record<SeatErrorCode, string> = {
  invalid_username: "That is not a valid GitHub username.",
  not_in_plan: "Your plan does not include GitHub access. Pro and Team do.",
  license_inactive: "This license is not active.",
  seat_limit: "All seats on this license are in use. Remove one to add someone else.",
  user_not_found: "No GitHub account has that username.",
  github_unavailable: "GitHub access could not be updated just now. Please try again shortly.",
  not_found: "That seat does not exist.",
};

/** An error whose message can be shown to the buyer. */
export class SeatError extends Error {
  constructor(readonly code: SeatErrorCode) {
    super(MESSAGES[code]);
    this.name = "SeatError";
  }
}

const live = ne(githubSeats.status, "removed");

export async function listSeats(licenseId: string, db?: Db): Promise<Seat[]> {
  const d = db ?? (await getDb());
  return d
    .select()
    .from(githubSeats)
    .where(and(eq(githubSeats.licenseId, licenseId), live))
    .orderBy(githubSeats.createdAt);
}

/**
 * Gives `rawUsername` read access under a license. Adding someone who already has a seat
 * retries their access (useful after a failure) instead of taking another seat.
 */
export async function addSeat(licenseId: string, rawUsername: string, db?: Db): Promise<Seat> {
  const parsed = githubUsernameSchema.safeParse(rawUsername);
  if (!parsed.success) throw new SeatError("invalid_username");
  const username = parsed.data;
  const github = getGitHubAccess();
  if (!github.configured) throw new SeatError("github_unavailable");
  const d = db ?? (await getDb());

  const { seat, tier } = await d.transaction(async (tx) => {
    const [license] = await tx
      .select()
      .from(licenses)
      .where(eq(licenses.id, licenseId))
      .for("update");
    if (!license) throw new SeatError("not_found");
    if (license.status !== "active") throw new SeatError("license_inactive");
    if (!ENTITLEMENTS[license.tier].templates) throw new SeatError("not_in_plan");
    const [existing] = await tx
      .select()
      .from(githubSeats)
      .where(and(eq(githubSeats.licenseId, licenseId), eq(githubSeats.username, username), live));
    if (existing) return { seat: existing, tier: license.tier };
    const [{ used }] = (await tx
      .select({ used: count() })
      .from(githubSeats)
      .where(and(eq(githubSeats.licenseId, licenseId), live))) as [{ used: number }];
    if (used >= license.seatLimit) throw new SeatError("seat_limit");
    const [created] = await tx
      .insert(githubSeats)
      .values({ licenseId, username, status: "pending" })
      .returning();
    return { seat: created!, tier: license.tier };
  });
  if (seat.status === "active") return seat;

  try {
    const result = await github.grant(username, tier === "team");
    const [updated] = await d
      .update(githubSeats)
      .set({ status: result === "active" ? "active" : "pending", lastError: null })
      .where(eq(githubSeats.id, seat.id))
      .returning();
    log.info("github seat granted", { licenseId });
    return updated!;
  } catch (error) {
    if (error instanceof GitHubUserNotFound) {
      // Free the seat: nothing was granted.
      await d.delete(githubSeats).where(eq(githubSeats.id, seat.id));
      throw new SeatError("user_not_found");
    }
    const message = errorMessage(error);
    await d
      .update(githubSeats)
      .set({ status: "failed", lastError: message })
      .where(eq(githubSeats.id, seat.id));
    log.error("github seat grant failed", { licenseId, error: message });
    throw new SeatError("github_unavailable");
  }
}

/** Removes a seat and its GitHub access. */
export async function removeSeat(licenseId: string, seatId: string, db?: Db): Promise<void> {
  const d = db ?? (await getDb());
  const [row] = await d
    .select({ seat: githubSeats, tier: licenses.tier })
    .from(githubSeats)
    .innerJoin(licenses, eq(licenses.id, githubSeats.licenseId))
    .where(and(eq(githubSeats.id, seatId), eq(githubSeats.licenseId, licenseId), live));
  if (!row) throw new SeatError("not_found");
  try {
    await getGitHubAccess().revoke(row.seat.username, row.tier === "team");
  } catch (error) {
    log.error("github seat removal failed", { licenseId, error: errorMessage(error) });
    throw new SeatError("github_unavailable");
  }
  await d
    .update(githubSeats)
    .set({ status: "removed", removedAt: new Date() })
    .where(eq(githubSeats.id, seatId));
  log.info("github seat removed", { licenseId });
}

import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, expect, it, vi } from "vitest";

let sessions: typeof import("./session");
beforeAll(async () => {
  vi.stubEnv("MIGRATION_DATABASE_URL", undefined);
  vi.stubEnv("MIGRATION_STAFF_PASSWORD", randomBytes(20).toString("hex"));
  vi.stubEnv("MIGRATION_SESSION_SECRET", randomBytes(32).toString("hex"));
  sessions = await import("./session");
});
afterAll(() => vi.unstubAllEnvs());

it("accepts only a signed and unexpired session", () => {
  const now = Date.now();
  const token = sessions.issueSession(now);
  expect(sessions.validSession(token, now)).toBe(true);
  expect(sessions.validSession(token + "x", now)).toBe(false);
  expect(sessions.validSession(token, now + 3_600_000)).toBe(false);
});

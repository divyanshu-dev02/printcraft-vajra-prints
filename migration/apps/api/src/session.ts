import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import config from "./config";

function equal(left: string, right: string) {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(left), digest(right));
}
export const verifyPassword = (input: string) =>
  equal(input, config.MIGRATION_STAFF_PASSWORD);
const sign = (value: string) =>
  createHmac("sha256", config.MIGRATION_SESSION_SECRET)
    .update(value)
    .digest("base64url");
export function issueSession(now = Date.now()) {
  const expiry = String(now + 60 * 60 * 1000);
  return `${expiry}.${sign(expiry)}`;
}
export function validSession(token: string, now = Date.now()) {
  const [expiry, signature, extra] = token.split(".");
  return (
    !extra &&
    /^\d{13}$/.test(expiry) &&
    Number(expiry) > now &&
    Boolean(signature) &&
    equal(signature, sign(expiry))
  );
}

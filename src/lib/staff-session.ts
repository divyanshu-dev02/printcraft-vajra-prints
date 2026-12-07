import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

export const staffCookie = "printcraft_staff";
export const staffSessionSeconds = 8 * 60 * 60;

function equal(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function validStaffCredentials(id: unknown, password: unknown) {
  const configuredId = process.env.STAFF_ADMIN_ID;
  const configuredPassword = process.env.STAFF_ADMIN_PASSWORD;
  return Boolean(configuredId && configuredPassword &&
    typeof id === "string" && typeof password === "string" &&
    equal(id, configuredId) && equal(password, configuredPassword));
}

function sign(expires: string) {
  const password = process.env.STAFF_ADMIN_PASSWORD;
  return password && createHmac("sha256", password).update(`printcraft-staff:${expires}`).digest("hex");
}

export function createStaffSession() {
  const expires = String(Date.now() + staffSessionSeconds * 1_000);
  return `${expires}.${sign(expires)}`;
}

export function hasStaffSession(request: NextRequest) {
  const [expires, signature] = (request.cookies.get(staffCookie)?.value ?? "").split(".");
  if (!signature || !/^\d{13}$/.test(expires) || Number(expires) <= Date.now()) return false;
  const expected = sign(expires);
  return Boolean(expected && equal(signature, expected));
}

import { NextResponse } from "next/server";

export function isDemoCommerceEnabled() {
  return process.env.NODE_ENV === "development" && process.env.PRINTCRAFT_ENABLE_DEMO === "true";
}

/** The seeded order store and simulated integrations are for local development. */
export function blockLiveDemoCommerce() {
  if (isDemoCommerceEnabled()) {
    return null;
  }

  return NextResponse.json({ error: "Commerce is currently unavailable." }, { status: 503 });
}

import { NextResponse, type NextRequest } from "next/server";
import { blockLiveDemoCommerce } from "@/lib/demo-commerce";
import { createStaffSession, hasStaffSession, staffCookie, staffSessionSeconds, validStaffCredentials } from "@/lib/staff-session";

const cookieOptions = { httpOnly: true, sameSite: "strict", path: "/" } as const;

export function GET(request: NextRequest) {
  return NextResponse.json({ authenticated: !blockLiveDemoCommerce() && hasStaffSession(request) });
}

export async function POST(request: NextRequest) {
  const unavailable = blockLiveDemoCommerce();
  if (unavailable) return unavailable;

  const body = await request.json().catch(() => null);
  if (!validStaffCredentials(body?.id, body?.password)) {
    return NextResponse.json({ error: "Invalid staff credentials." }, { status: 401 });
  }

  const response = NextResponse.json({ authenticated: true });
  response.cookies.set(staffCookie, createStaffSession(), { ...cookieOptions, maxAge: staffSessionSeconds });
  return response;
}

export function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(staffCookie, "", { ...cookieOptions, maxAge: 0 });
  return response;
}

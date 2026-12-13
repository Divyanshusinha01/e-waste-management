import { NextResponse } from "next/server";
import { SITE_GATE_COOKIE } from "@/lib/auth-gate";

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(SITE_GATE_COOKIE, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  return response;
}

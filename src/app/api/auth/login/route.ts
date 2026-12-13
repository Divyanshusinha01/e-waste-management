import { NextResponse } from "next/server";
import {
  SITE_GATE_COOKIE,
  createGateToken,
  getAdminPassword,
} from "@/lib/auth-gate";
import { jsonError } from "@/lib/api";
import { loginSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { password } = loginSchema.parse(body);

    if (password !== getAdminPassword()) {
      return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }

    const response = NextResponse.json({ success: true });
    response.cookies.set(SITE_GATE_COOKIE, await createGateToken(password), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (error) {
    return jsonError(error);
  }
}

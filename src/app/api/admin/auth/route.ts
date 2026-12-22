import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, signToken, verifyToken } from "@/lib/adminSession";

// Check current session
export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!sessionToken) {
      return NextResponse.json({ authenticated: false });
    }

    const { valid, email } = verifyToken(sessionToken);
    if (!valid) {
      return NextResponse.json({ authenticated: false });
    }

    return NextResponse.json({ authenticated: true, email });
  } catch (error: any) {
    return NextResponse.json({ authenticated: false, error: error.message }, { status: 500 });
  }
}

// Login
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = body;

    const envAdminEmail = (process.env.ADMIN_EMAIL || "santoshkingsahani95@gmail.com").trim().toLowerCase();
    const envAdminPassword = process.env.ADMIN_PASSWORD || "P@ss-W0rd";

    const inputEmail = (email || "").trim().toLowerCase();
    const inputPassword = password || "";

    if (inputEmail !== envAdminEmail || inputPassword !== envAdminPassword) {
      return NextResponse.json(
        { success: false, error: "Invalid super admin email or password" },
        { status: 401 }
      );
    }

    // Generate signed session token
    const token = signToken(envAdminEmail);

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      sameSite: "lax",
    });

    return NextResponse.json({
      success: true,
      email: envAdminEmail,
      message: "Authenticated successfully",
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// Logout
export async function DELETE() {
  try {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE_NAME);
    return NextResponse.json({ success: true, message: "Logged out successfully" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

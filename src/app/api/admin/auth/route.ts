import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";

const SESSION_COOKIE_NAME = "daisyhub_admin_session";
const SESSION_SECRET = process.env.SESSION_SECRET || "daisyhub-super-admin-secret-key-2026";

function signToken(email: string): string {
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
  const data = JSON.stringify({ email, expiresAt });
  const signature = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(data)
    .digest("hex");
  return `${Buffer.from(data).toString("base64")}.${signature}`;
}

function verifyToken(token: string): { valid: boolean; email?: string } {
  try {
    const [payloadB64, signature] = token.split(".");
    if (!payloadB64 || !signature) return { valid: false };

    const data = Buffer.from(payloadB64, "base64").toString("utf-8");
    const expectedSig = crypto
      .createHmac("sha256", SESSION_SECRET)
      .update(data)
      .digest("hex");

    if (signature !== expectedSig) return { valid: false };

    const parsed = JSON.parse(data);
    if (!parsed.expiresAt || Date.now() > parsed.expiresAt) {
      return { valid: false };
    }

    return { valid: true, email: parsed.email };
  } catch {
    return { valid: false };
  }
}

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

    const envAdminEmail = (process.env.ADMIN_EMAIL || "admin@daisyhub.com").trim().toLowerCase();
    const envAdminPassword = process.env.ADMIN_PASSWORD || "daisyhubadmin";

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

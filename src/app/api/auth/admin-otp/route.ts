import { NextResponse } from "next/server";
import { ADMIN_MOBILE, MOCK_OTP } from "@/lib/constants";
import { createOtpSession, isValidMobile, normalizeMobile, verifyOtpSession } from "@/lib/otp";
import { createSession, getDashboardPath } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { mobile } = await request.json();
    const normalized = normalizeMobile(mobile || "");

    if (!isValidMobile(normalized)) {
      return NextResponse.json({ error: "Valid 10-digit mobile number required" }, { status: 400 });
    }

    if (normalized !== ADMIN_MOBILE) {
      return NextResponse.json(
        { error: "This is not an authorized admin number. Access is restricted to approved administrators." },
        { status: 403 }
      );
    }

    await createOtpSession(normalized, "MOBILE");

    return NextResponse.json({
      success: true,
      message: "Admin OTP sent successfully",
      devOtp: process.env.NODE_ENV === "development" ? MOCK_OTP : undefined,
    });
  } catch (error) {
    console.error("admin send-otp error:", error);
    return NextResponse.json({ error: "Failed to send OTP" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { mobile, otp } = await request.json();
    const normalized = normalizeMobile(mobile || "");

    if (normalized !== ADMIN_MOBILE) {
      return NextResponse.json({ error: "Unauthorized admin number" }, { status: 403 });
    }

    const result = await verifyOtpSession(normalized, "MOBILE", otp);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    await createSession({
      userId: "admin",
      mobile: normalized,
      role: "ADMIN",
      firstName: "Nestro",
      lastName: "Admin",
    });

    return NextResponse.json({
      success: true,
      redirectTo: getDashboardPath("ADMIN"),
    });
  } catch (error) {
    console.error("admin verify-otp error:", error);
    return NextResponse.json({ error: "Failed to verify OTP" }, { status: 500 });
  }
}

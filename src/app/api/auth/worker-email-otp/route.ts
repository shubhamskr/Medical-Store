import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createOtpSession, isValidEmail, verifyOtpSession } from "@/lib/otp";
import { MOCK_OTP } from "@/lib/constants";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ error: "Valid email address required" }, { status: 400 });
    }

    const existing = await prisma.worker.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existing) {
      return NextResponse.json(
        {
          error: "This email address is already registered. Please sign in.",
          code: "ALREADY_EXISTS",
        },
        { status: 409 }
      );
    }

    await createOtpSession(email.toLowerCase(), "EMAIL");

    return NextResponse.json({
      success: true,
      message: "Email OTP sent successfully",
      devOtp: process.env.NODE_ENV === "development" ? MOCK_OTP : undefined,
    });
  } catch (error) {
    console.error("worker email send-otp error:", error);
    return NextResponse.json({ error: "Failed to send email OTP" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { email, otp } = await request.json();

    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ error: "Valid email address required" }, { status: 400 });
    }

    const normalized = email.toLowerCase();
    const result = await verifyOtpSession(normalized, "EMAIL", otp);

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, emailVerified: true });
  } catch (error) {
    console.error("worker email verify-otp error:", error);
    return NextResponse.json({ error: "Failed to verify email OTP" }, { status: 500 });
  }
}

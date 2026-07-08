import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  createOtpSession,
  isValidMobile,
  normalizeMobile,
  verifyOtpSession,
} from "@/lib/otp";
import {
  createSession,
  createWorkerRegistrationTokenValue,
  getDashboardPath,
  WORKER_REG_COOKIE,
} from "@/lib/auth";
import { getWorkerAuthConflict } from "@/lib/cross-role-auth";
import { MOCK_OTP, NESTRO_EXPERT_AUTH_MESSAGES } from "@/lib/constants";

export async function POST(request: Request) {
  try {
    const { mobile, purpose } = await request.json();
    const normalized = normalizeMobile(mobile || "");

    if (!isValidMobile(normalized)) {
      return NextResponse.json({ error: "Valid 10-digit mobile number required" }, { status: 400 });
    }

    const existing = await prisma.worker.findUnique({ where: { mobile: normalized } });
    const crossRole = await getWorkerAuthConflict(normalized, purpose === "register" ? "register" : "login");

    if (crossRole) {
      return NextResponse.json(
        { error: crossRole.error, code: crossRole.code, title: crossRole.title },
        { status: 409 }
      );
    }

    if (purpose === "login" && !existing) {
      return NextResponse.json(
        {
          error: NESTRO_EXPERT_AUTH_MESSAGES.NOT_REGISTERED.message,
          code: "NOT_REGISTERED",
        },
        { status: 404 }
      );
    }

    if (purpose === "register" && existing) {
      return NextResponse.json(
        {
          error: NESTRO_EXPERT_AUTH_MESSAGES.ALREADY_EXISTS.message,
          code: "ALREADY_EXISTS",
        },
        { status: 409 }
      );
    }

    await createOtpSession(normalized, "MOBILE");

    return NextResponse.json({
      success: true,
      message: "OTP sent successfully",
      devOtp: process.env.NODE_ENV === "development" ? MOCK_OTP : undefined,
    });
  } catch (error) {
    console.error("worker send-otp error:", error);
    return NextResponse.json(
      { error: "Unable to send OTP right now. Please try again in a moment." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const { mobile, otp, purpose } = await request.json();
    const normalized = normalizeMobile(mobile || "");

    if (!isValidMobile(normalized)) {
      return NextResponse.json({ error: "Valid mobile number required" }, { status: 400 });
    }

    const result = await verifyOtpSession(normalized, "MOBILE", otp);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const existing = await prisma.worker.findUnique({ where: { mobile: normalized } });
    const crossRole = await getWorkerAuthConflict(normalized, purpose === "register" ? "register" : "login");

    if (crossRole) {
      return NextResponse.json(
        { error: crossRole.error, code: crossRole.code, title: crossRole.title },
        { status: 409 }
      );
    }

    if (purpose === "register") {
      if (existing) {
        return NextResponse.json(
          {
            error: NESTRO_EXPERT_AUTH_MESSAGES.ALREADY_EXISTS.message,
            code: "ALREADY_EXISTS",
          },
          { status: 409 }
        );
      }

      const { token, expiresAt } = await createWorkerRegistrationTokenValue(normalized);
      const response = NextResponse.json({ success: true, redirectTo: "/register/worker" });
      response.cookies.set(WORKER_REG_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        expires: expiresAt,
        sameSite: "lax",
        path: "/",
      });
      return response;
    }

    if (!existing) {
      return NextResponse.json(
        {
          error: NESTRO_EXPERT_AUTH_MESSAGES.NOT_REGISTERED.message,
          code: "NOT_REGISTERED",
        },
        { status: 404 }
      );
    }

    if (existing.status === "SUSPENDED") {
      return NextResponse.json(
        { error: "Your Nestro Expert account has been suspended. Please contact Nestro support." },
        { status: 403 }
      );
    }

    if (existing.status === "PAUSED") {
      return NextResponse.json(
        {
          error: "Your Nestro Expert account is temporarily paused. Please contact Nestro support.",
        },
        { status: 403 }
      );
    }

    if (existing.status !== "APPROVED") {
      return NextResponse.json(
        {
          error: "Your Nestro Expert profile is not approved yet. Please wait for admin approval.",
        },
        { status: 403 }
      );
    }

    await createSession({
      userId: existing.id,
      mobile: existing.mobile,
      role: "WORKER",
      firstName: existing.firstName,
      lastName: existing.lastName,
    });

    return NextResponse.json({
      success: true,
      redirectTo: getDashboardPath("WORKER"),
    });
  } catch (error) {
    console.error("worker verify-otp error:", error);
    return NextResponse.json(
      { error: "Unable to complete verification right now. Please try again." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  createOtpSession,
  isValidMobile,
  normalizeMobile,
  verifyOtpSession,
} from "@/lib/otp";
import {
  createRegistrationTokenValue,
  createSession,
  getDashboardPath,
  REG_COOKIE,
} from "@/lib/auth";
import { getCustomerAuthConflict, getWorkerAuthConflict } from "@/lib/cross-role-auth";
import { CUSTOMER_AUTH_MESSAGES, MOCK_OTP } from "@/lib/constants";

export async function POST(request: Request) {
  try {
    const { mobile, purpose } = await request.json();
    const normalized = normalizeMobile(mobile || "");

    if (!isValidMobile(normalized)) {
      return NextResponse.json({ error: "Valid 10-digit mobile number required" }, { status: 400 });
    }

    const existing = await prisma.customer.findUnique({ where: { mobile: normalized } });
    const crossRole = await getCustomerAuthConflict(normalized, purpose === "register" ? "register" : "login");

    if (crossRole) {
      return NextResponse.json(
        { error: crossRole.error, code: crossRole.code, title: crossRole.title },
        { status: 409 }
      );
    }

    if (purpose === "login" && !existing) {
      return NextResponse.json(
        {
          error: CUSTOMER_AUTH_MESSAGES.NOT_REGISTERED.message,
          code: "NOT_REGISTERED",
        },
        { status: 404 }
      );
    }

    if (purpose === "register" && existing) {
      return NextResponse.json(
        {
          error: CUSTOMER_AUTH_MESSAGES.ALREADY_EXISTS.message,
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
    console.error("customer send-otp error:", error);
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

    const existing = await prisma.customer.findUnique({ where: { mobile: normalized } });
    const crossRole = await getCustomerAuthConflict(normalized, purpose === "register" ? "register" : "login");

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
            error: CUSTOMER_AUTH_MESSAGES.ALREADY_EXISTS.message,
            code: "ALREADY_EXISTS",
          },
          { status: 409 }
        );
      }

      const { token, expiresAt } = await createRegistrationTokenValue(normalized);
      const response = NextResponse.json({ success: true, redirectTo: "/register/customer" });
      response.cookies.set(REG_COOKIE, token, {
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
          error: CUSTOMER_AUTH_MESSAGES.NOT_REGISTERED.message,
          code: "NOT_REGISTERED",
        },
        { status: 404 }
      );
    }

    if (existing.status === "SUSPENDED") {
      return NextResponse.json(
        {
          error: "Your Nestro account has been suspended. Please contact Nestro support for assistance.",
          code: "ACCOUNT_SUSPENDED",
        },
        { status: 403 }
      );
    }

    if (existing.status === "PAUSED") {
      return NextResponse.json(
        {
          error: "Your Nestro account is temporarily paused. Please contact Nestro support for assistance.",
          code: "ACCOUNT_PAUSED",
        },
        { status: 403 }
      );
    }

    await createSession({
      userId: existing.id,
      mobile: existing.mobile,
      role: "CUSTOMER",
      firstName: existing.firstName,
      lastName: existing.lastName,
    });

    return NextResponse.json({
      success: true,
      redirectTo: getDashboardPath("CUSTOMER"),
    });
  } catch (error) {
    console.error("customer verify-otp error:", error);
    return NextResponse.json(
      { error: "Unable to complete verification right now. Please try again." },
      { status: 500 }
    );
  }
}

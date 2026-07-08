import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import type { Gender } from "@prisma/client";
import {
  clearRegistrationToken,
  createSession,
  getDashboardPath,
  getRegistrationToken,
} from "@/lib/auth";
import { isValidEmail, isValidMobile, normalizeMobile } from "@/lib/otp";
import { isPatnaCity, normalizeCityInput } from "@/lib/city-gate";
import { getCustomerAuthConflict } from "@/lib/cross-role-auth";
import { generateCustomerNumber } from "@/lib/order-utils";

export async function POST(request: Request) {
  try {
    const regToken = await getRegistrationToken();
    if (!regToken?.mobileVerified) {
      return NextResponse.json(
        { error: "Mobile verification is required. Please verify your mobile number first." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      firstName,
      lastName,
      city,
      address,
      email,
      gender,
      emailVerified,
    } = body;

    const mobile = normalizeMobile(regToken.mobile);

    if (!firstName?.trim() || !lastName?.trim() || !address?.trim() || !city?.trim()) {
      return NextResponse.json(
        { error: "First name, last name, city, and address are required" },
        { status: 400 }
      );
    }

    if (!isPatnaCity(city)) {
      return NextResponse.json({ error: "Registration is currently available in Patna only" }, { status: 400 });
    }

    if (!gender || !["MALE", "FEMALE"].includes(gender)) {
      return NextResponse.json({ error: "Please select a gender (Male or Female)" }, { status: 400 });
    }

    if (!isValidMobile(mobile)) {
      return NextResponse.json({ error: "Invalid mobile number" }, { status: 400 });
    }

    const normalizedEmail = email?.trim()?.toLowerCase() || null;

    if (normalizedEmail && !isValidEmail(normalizedEmail)) {
      return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
    }

    if (normalizedEmail && !emailVerified) {
      return NextResponse.json(
        { error: "Please verify your email address before completing registration" },
        { status: 400 }
      );
    }

    const existingMobile = await prisma.customer.findUnique({ where: { mobile } });
    if (existingMobile) {
      return NextResponse.json(
        {
          error: "This mobile number is already registered. Please sign in.",
          code: "ALREADY_EXISTS",
        },
        { status: 409 }
      );
    }

    const crossRole = await getCustomerAuthConflict(mobile, "register");
    if (crossRole) {
      return NextResponse.json(
        { error: crossRole.error, code: crossRole.code, title: crossRole.title },
        { status: 409 }
      );
    }

    if (normalizedEmail) {
      const existingEmail = await prisma.customer.findUnique({ where: { email: normalizedEmail } });
      if (existingEmail) {
        return NextResponse.json(
          {
            error: "This email address is already registered. Please sign in.",
            code: "ALREADY_EXISTS",
          },
          { status: 409 }
        );
      }
    }

    const customer = await prisma.$transaction(async (tx) => {
      const { customerNumber, customerSequence } = await generateCustomerNumber(tx);

      return tx.customer.create({
        data: {
          customerNumber,
          customerSequence,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          mobile,
          city: normalizeCityInput(city),
          address: address.trim(),
          email: normalizedEmail,
          gender: gender as Gender,
          mobileVerified: true,
          emailVerified: Boolean(normalizedEmail && emailVerified),
        },
      });
    });

    await clearRegistrationToken();

    await createSession({
      userId: customer.id,
      mobile: customer.mobile,
      role: "CUSTOMER",
      firstName: customer.firstName,
      lastName: customer.lastName,
    });

    revalidatePath("/admin/customers");
    revalidatePath("/admin/dashboard");
    revalidatePath("/customer/home");

    return NextResponse.json({
      success: true,
      redirectTo: getDashboardPath("CUSTOMER"),
    });
  } catch (error) {
    console.error("customer register error:", error);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}

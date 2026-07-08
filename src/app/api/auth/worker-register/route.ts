import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import type { Gender } from "@prisma/client";
import {
  clearWorkerRegistrationToken,
  createSession,
  getDashboardPath,
  getWorkerRegistrationToken,
} from "@/lib/auth";
import { isValidEmail, isValidMobile, normalizeMobile } from "@/lib/otp";
import { isPatnaCity, normalizeCityInput } from "@/lib/city-gate";
import { getWorkerAuthConflict } from "@/lib/cross-role-auth";
import {
  getIdProofValidationError,
  isIdProofType,
  normalizeIdProofNumber,
} from "@/lib/id-proof";
import { generateWorkerNumber } from "@/lib/order-utils";
import { SERVICES } from "@/lib/constants";

const VALID_TRADE_SLUGS: string[] = SERVICES.map((s) => s.slug);

export async function POST(request: Request) {
  try {
    const regToken = await getWorkerRegistrationToken();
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
      address,
      city,
      pincode,
      primaryTrade,
      skills,
      experienceYears,
      idProofType,
      idProofNumber,
      bankAccountName,
      bankAccountNumber,
      bankIfsc,
      bio,
      email,
      gender,
      emailVerified,
    } = body;

    const mobile = normalizeMobile(regToken.mobile);

    if (!firstName?.trim() || !lastName?.trim() || !address?.trim() || !city?.trim()) {
      return NextResponse.json(
        { error: "First name, last name, address, and city are required" },
        { status: 400 }
      );
    }

    if (!isPatnaCity(city)) {
      return NextResponse.json({ error: "Registration is currently available in Patna only" }, { status: 400 });
    }

    if (!primaryTrade || !VALID_TRADE_SLUGS.includes(primaryTrade)) {
      return NextResponse.json({ error: "Please select your primary trade / skill" }, { status: 400 });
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

    const proofType = idProofType?.trim();
    if (!proofType || !isIdProofType(proofType)) {
      return NextResponse.json({ error: "Please select a valid ID proof type" }, { status: 400 });
    }

    const normalizedIdProofNumber = normalizeIdProofNumber(proofType, String(idProofNumber ?? ""));
    const idProofError = getIdProofValidationError(proofType, normalizedIdProofNumber);
    if (idProofError) {
      return NextResponse.json({ error: idProofError }, { status: 400 });
    }

    const skillList = Array.isArray(skills)
      ? skills.filter((s: string) => VALID_TRADE_SLUGS.includes(s))
      : [];

    const existingMobile = await prisma.worker.findUnique({ where: { mobile } });
    if (existingMobile) {
      return NextResponse.json(
        {
          error: "This mobile number is already registered. Please sign in.",
          code: "ALREADY_EXISTS",
        },
        { status: 409 }
      );
    }

    const crossRole = await getWorkerAuthConflict(mobile, "register");
    if (crossRole) {
      return NextResponse.json(
        { error: crossRole.error, code: crossRole.code, title: crossRole.title },
        { status: 409 }
      );
    }

    if (normalizedEmail) {
      const existingEmail = await prisma.worker.findUnique({ where: { email: normalizedEmail } });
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

    const worker = await prisma.$transaction(async (tx) => {
      const { workerNumber, workerSequence } = await generateWorkerNumber(tx);

      return tx.worker.create({
        data: {
          workerNumber,
          workerSequence,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          mobile,
          address: address.trim(),
          city: normalizeCityInput(city),
          pincode: pincode?.trim() || null,
          primaryTrade,
          skills: skillList,
          experienceYears: experienceYears ? Number(experienceYears) : null,
          idProofType: proofType,
          idProofNumber: normalizedIdProofNumber,
          bankAccountName: bankAccountName?.trim() || null,
          bankAccountNumber: bankAccountNumber?.trim() || null,
          bankIfsc: bankIfsc?.trim()?.toUpperCase() || null,
          bio: bio?.trim() || null,
          email: normalizedEmail,
          gender: gender as Gender,
          mobileVerified: true,
          emailVerified: Boolean(normalizedEmail && emailVerified),
          status: "PENDING_APPROVAL",
        },
      });
    });

    await clearWorkerRegistrationToken();

    await createSession({
      userId: worker.id,
      mobile: worker.mobile,
      role: "WORKER",
      firstName: worker.firstName,
      lastName: worker.lastName,
    });

    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/workers");

    return NextResponse.json({
      success: true,
      redirectTo: getDashboardPath("WORKER"),
    });
  } catch (error) {
    console.error("worker register error:", error);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}

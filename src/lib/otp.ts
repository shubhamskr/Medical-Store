import { prisma } from "@/lib/prisma";
import { MOCK_OTP, OTP_EXPIRY_MINUTES } from "@/lib/constants";

export async function createOtpSession(target: string, type: "MOBILE" | "EMAIL") {
  await prisma.otpSession.deleteMany({ where: { target, type } });

  await prisma.otpSession.create({
    data: {
      target,
      type,
      otp: MOCK_OTP,
      expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
    },
  });
}

export async function verifyOtpSession(target: string, type: "MOBILE" | "EMAIL", otp: string) {
  const session = await prisma.otpSession.findFirst({
    where: { target, type },
    orderBy: { createdAt: "desc" },
  });

  if (!session || session.otp !== otp) {
    return { ok: false as const, error: "Invalid OTP" };
  }

  if (session.expiresAt < new Date()) {
    return { ok: false as const, error: "OTP expired. Please request a new one." };
  }

  await prisma.otpSession.deleteMany({ where: { target, type } });
  return { ok: true as const };
}

export function normalizeMobile(mobile: string) {
  return mobile.replace(/\D/g, "").slice(-10);
}

export function isValidMobile(mobile: string) {
  return /^[6-9]\d{9}$/.test(mobile);
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

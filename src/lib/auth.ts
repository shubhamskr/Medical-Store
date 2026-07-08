import { SignJWT, jwtVerify } from "jose";

const SESSION_COOKIE = "nestro_session";
const REG_COOKIE = "nestro_reg_token";
const WORKER_REG_COOKIE = "nestro_worker_reg_token";
const secretKey = process.env.AUTH_SECRET || "dev-secret-change-in-production";
const encodedKey = new TextEncoder().encode(secretKey);

export type UserRole = "CUSTOMER" | "WORKER" | "ADMIN";

export type SessionPayload = {
  userId: string;
  mobile: string;
  role: UserRole;
  firstName?: string;
  lastName?: string;
};

export type RegistrationTokenPayload = {
  mobile: string;
  mobileVerified: true;
};

export async function createSession(payload: SessionPayload) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const session = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(encodedKey);

  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    sameSite: "lax",
    path: "/",
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const session = cookieStore.get(SESSION_COOKIE)?.value;
  if (!session) return null;

  try {
    const { payload } = await jwtVerify(session, encodedKey);
    return payload as SessionPayload;
  } catch {
    return null;
  }
}

export async function deleteSession() {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function createRegistrationTokenValue(mobile: string) {
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

  const token = await new SignJWT({ mobile, mobileVerified: true })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(encodedKey);

  return { token, expiresAt };
}

export async function createRegistrationToken(mobile: string) {
  const { token, expiresAt } = await createRegistrationTokenValue(mobile);

  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  cookieStore.set(REG_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    sameSite: "lax",
    path: "/",
  });
}

export async function getRegistrationToken(): Promise<RegistrationTokenPayload | null> {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const token = cookieStore.get(REG_COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, encodedKey);
    return payload as RegistrationTokenPayload;
  } catch {
    return null;
  }
}

export async function clearRegistrationToken() {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  cookieStore.delete(REG_COOKIE);
}

export async function createWorkerRegistrationTokenValue(mobile: string) {
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

  const token = await new SignJWT({ mobile, mobileVerified: true })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(encodedKey);

  return { token, expiresAt };
}

export async function createWorkerRegistrationToken(mobile: string) {
  const { token, expiresAt } = await createWorkerRegistrationTokenValue(mobile);

  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  cookieStore.set(WORKER_REG_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    sameSite: "lax",
    path: "/",
  });
}

export async function getWorkerRegistrationToken(): Promise<RegistrationTokenPayload | null> {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const token = cookieStore.get(WORKER_REG_COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, encodedKey);
    return payload as RegistrationTokenPayload;
  } catch {
    return null;
  }
}

export async function clearWorkerRegistrationToken() {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  cookieStore.delete(WORKER_REG_COOKIE);
}

export function getDashboardPath(role: UserRole) {
  switch (role) {
    case "ADMIN":
      return "/admin/dashboard";
    case "WORKER":
      return "/worker/home";
    default:
      return "/customer/home";
  }
}

export { SESSION_COOKIE, REG_COOKIE, WORKER_REG_COOKIE };

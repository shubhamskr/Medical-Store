import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null });
  }

  return NextResponse.json({
    user: {
      userId: session.userId,
      mobile: session.mobile,
      role: session.role,
      firstName: session.firstName,
      lastName: session.lastName,
      name: [session.firstName, session.lastName].filter(Boolean).join(" ") || session.mobile,
    },
  });
}

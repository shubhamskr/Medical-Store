import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isPatnaCity, normalizeCityInput } from "@/lib/city-gate";
import { upsertLaunchWaitlistEntry } from "@/lib/launch-waitlist-store";
import { isValidMobile, normalizeMobile } from "@/lib/otp";
import { notifyAdminWhatsApp } from "@/lib/whatsapp";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { city, mobile, name, source } = body;

    if (source !== "HOMEPAGE") {
      return NextResponse.json({ error: "Invalid request. Please try again." }, { status: 400 });
    }

    const cityName = normalizeCityInput(String(city ?? ""));
    if (!cityName) {
      return NextResponse.json({ error: "Please enter a city name." }, { status: 400 });
    }

    if (isPatnaCity(cityName)) {
      return NextResponse.json(
        { error: "Nestro is already live in Patna. Please use Login or Register to get started." },
        { status: 400 }
      );
    }

    const normalizedMobile = normalizeMobile(String(mobile ?? ""));
    if (!isValidMobile(normalizedMobile)) {
      return NextResponse.json({ error: "Please enter a valid 10-digit mobile number." }, { status: 400 });
    }

    const trimmedName = String(name ?? "").trim();
    if (!trimmedName) {
      return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    }

    await upsertLaunchWaitlistEntry({
      source: "HOMEPAGE",
      role: "CUSTOMER",
      city: cityName,
      mobile: normalizedMobile,
      name: trimmedName,
    });

    await notifyAdminWhatsApp(
      [
        "Nestro City Launch Request",
        "",
        `Name: ${trimmedName}`,
        `City: ${cityName}`,
        `Mobile: ${normalizedMobile}`,
        "",
        "Review on Admin → City Requests.",
      ].join("\n")
    );

    revalidatePath("/admin/launch-interest");

    return NextResponse.json({
      success: true,
      message: `We will notify you when Nestro launches in ${cityName}.`,
    });
  } catch (error) {
    console.error("launch waitlist error:", error);
    return NextResponse.json(
      { error: "Could not save your request right now. Please try again in a moment." },
      { status: 500 }
    );
  }
}

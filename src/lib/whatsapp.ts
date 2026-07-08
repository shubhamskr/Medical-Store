import { ADMIN_MOBILE } from "@/lib/constants";
import { MATERIAL_QUOTE_WINDOW_MINUTES } from "@/lib/material-order-utils";

function normalizeIndianPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.startsWith("91") && digits.length === 12) return digits;
  return digits;
}

async function sendWhatsApp(to: string, message: string) {
  const webhookUrl = process.env.WHATSAPP_WEBHOOK_URL;

  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to, message }),
      });
    } catch (error) {
      console.error("WhatsApp webhook error:", error);
    }
    return;
  }

  const waLink = `https://wa.me/${normalizeIndianPhone(to)}?text=${encodeURIComponent(message)}`;
  console.log(`[Nestro WhatsApp → ${to}] ${message}`);
  console.log(`[Nestro WhatsApp link] ${waLink}`);
}

export async function notifyAdminWhatsApp(message: string) {
  const adminPhone = process.env.ADMIN_WHATSAPP || ADMIN_MOBILE;
  await sendWhatsApp(adminPhone, message);
}

export async function notifyCustomerWhatsApp(mobile: string, message: string) {
  await sendWhatsApp(mobile, message);
}

export function buildMaterialQuoteRequestWhatsApp(params: {
  orderNumber: string;
  materialName: string;
  materialBrand?: string | null;
  customerName: string;
  customerMobile: string;
  deliveryAddress: string;
  notes?: string | null;
}) {
  return [
    "Nestro Material Quote Request",
    "",
    `Order ID: ${params.orderNumber}`,
    `Material: ${params.materialName}`,
    params.materialBrand ? `Cement Brand: ${params.materialBrand}` : null,
    `Customer: ${params.customerName}`,
    `Mobile: ${params.customerMobile}`,
    `Delivery Address: ${params.deliveryAddress}`,
    params.notes ? `Quantity & Notes: ${params.notes}` : null,
    "",
    `Please submit the official rate quote on the Nestro admin portal within ${MATERIAL_QUOTE_WINDOW_MINUTES} minutes.`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildCustomerOrderUpdateWhatsApp(params: {
  customerName: string;
  orderNumber: string;
  orderLabel: string;
  updateMessage: string;
}) {
  return [
    "Nestro Order Update",
    "",
    `Hello ${params.customerName},`,
    "",
    `${params.orderLabel} (${params.orderNumber})`,
    params.updateMessage,
    "",
    "Open your Nestro customer dashboard for full details.",
  ].join("\n");
}

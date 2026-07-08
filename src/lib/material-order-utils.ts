export const MATERIAL_QUOTE_WINDOW_MINUTES = 5;

export function buildMaterialQuoteRequestedMessage(orderNumber: string, materialName: string) {
  return `Your quote request for ${materialName} (${orderNumber}) has been received. Our operations team is preparing your official rate quote — it will arrive within ${MATERIAL_QUOTE_WINDOW_MINUTES} minutes.`;
}

export function buildMaterialQuoteSentMessage(
  materialName: string,
  orderNumber: string,
  quotedTotalPrice: number
) {
  return `Your official rate quote for ${materialName} (${orderNumber}) is ready: ₹${quotedTotalPrice.toLocaleString("en-IN")}. Please review and confirm to place your order.`;
}

export function buildMaterialQuoteExpiredMessage(materialName: string, orderNumber: string) {
  return `The quote window for ${materialName} (${orderNumber}) has expired. Please submit a new quote request or contact Nestro support for assistance.`;
}

export function buildMaterialOrderConfirmedMessage(
  materialName: string,
  orderNumber: string,
  depositAmount: number,
  balanceAmount: number
) {
  return `Your ${materialName} order (${orderNumber}) is confirmed. Please arrange 50% advance payment of ₹${depositAmount.toLocaleString("en-IN")} before delivery. The remaining balance of ₹${balanceAmount.toLocaleString("en-IN")} is due after verified delivery.`;
}

export function buildMaterialDepositConfirmedMessage(materialName: string, orderNumber: string) {
  return `Advance payment received for ${materialName} (${orderNumber}). Your material dispatch and delivery schedule is now being finalised by our team.`;
}

export function buildMaterialDeliveredMessage(materialName: string, orderNumber: string) {
  return `Your ${materialName} order (${orderNumber}) has been delivered on site. Please complete the remaining 50% balance payment and share your delivery verification OTP with our admin team to close the order.`;
}

export function buildMaterialCompletedMessage(materialName: string, orderNumber: string) {
  return `Your ${materialName} order (${orderNumber}) is fully completed. Delivery has been verified and payment is settled. Thank you for choosing Nestro.`;
}

export function buildMaterialQuoteRejectedMessage(materialName: string, orderNumber: string) {
  return `Your quote request for ${materialName} (${orderNumber}) could not be fulfilled at this time. Please contact Nestro support for assistance.`;
}

export function splitHalfPayment(total: number) {
  const depositAmount = Math.ceil(total / 2);
  const balanceAmount = total - depositAmount;
  return { depositAmount, balanceAmount };
}

export function isQuoteExpired(deadline: Date | null | undefined, status: string) {
  if (status !== "QUOTE_REQUESTED" || !deadline) return false;
  return Date.now() > deadline.getTime();
}

export function formatInr(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatServicePrice(basePrice: number, priceUnit: string) {
  return `${formatInr(basePrice)} ${priceUnit}`;
}

export function formatMaterialPrice(unitPrice: number, unit: string) {
  return `${formatInr(unitPrice)} ${unit}`;
}

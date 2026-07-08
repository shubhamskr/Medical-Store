import { resolveIndianLocation, validateIndianLocation } from "@/lib/indian-locations";

export const NESTRO_LAUNCH_CITY = "Patna";

export { validateIndianLocation, resolveIndianLocation };

export function normalizeCityInput(value: string) {
  const resolved = resolveIndianLocation(value);
  if (resolved) return resolved;
  return value.trim().replace(/\s+/g, " ");
}

export function isPatnaCity(value: string) {
  const trimmed = value.trim().toLowerCase();
  if (trimmed === NESTRO_LAUNCH_CITY.toLowerCase()) return true;
  const canonical = resolveIndianLocation(value);
  return canonical?.toLowerCase() === NESTRO_LAUNCH_CITY.toLowerCase();
}

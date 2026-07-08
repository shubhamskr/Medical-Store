export const ADMIN_NOTIFICATIONS_STORAGE_KEY = "nestro_admin_seen_notifications";

export function readSeenNotificationIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ADMIN_NOTIFICATIONS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function markNotificationIdsSeen(ids: string[]) {
  if (typeof window === "undefined" || ids.length === 0) return;
  const prev = readSeenNotificationIds();
  const next = [...new Set([...prev, ...ids])];
  localStorage.setItem(ADMIN_NOTIFICATIONS_STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("nestro-admin-notifications-seen"));
}

export function cityRequestNotificationId(requestId: string) {
  return `city-request-${requestId}`;
}

import { getAdminNotifications } from "@/lib/admin-notifications";
import { AdminNotifications } from "@/components/admin/admin-notifications";

export async function AdminNotificationsBar() {
  const items = await getAdminNotifications();
  return <AdminNotifications items={items} />;
}

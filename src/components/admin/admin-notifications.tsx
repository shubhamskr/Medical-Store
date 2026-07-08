"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  ChevronRight,
  ClipboardList,
  MapPin,
  MessageSquare,
  Package,
  RefreshCw,
  ShieldCheck,
  Truck,
  UserRound,
  Wrench,
  X,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { AdminNotificationItem } from "@/lib/admin-notifications";
import {
  markNotificationIdsSeen,
  readSeenNotificationIds,
} from "@/lib/admin-notification-seen";

const iconMap = {
  order_pending: ClipboardList,
  order_replacement: RefreshCw,
  order_completion: ShieldCheck,
  support: MessageSquare,
  customer: UserRound,
  worker: Wrench,
  material_quote: Package,
  material_delivery: Truck,
  city_request: MapPin,
};

const colorMap = {
  order_pending: "text-amber-600",
  order_replacement: "text-emerald-600",
  order_completion: "text-blue-600",
  support: "text-violet-600",
  customer: "text-slate-600",
  worker: "text-emerald-700",
  material_quote: "text-stone-700",
  material_delivery: "text-emerald-700",
  city_request: "text-sky-600",
};

export function AdminNotifications({ items }: { items: AdminNotificationItem[] }) {
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function refreshSeen() {
      setSeenIds(readSeenNotificationIds());
    }
    refreshSeen();
    setReady(true);
    window.addEventListener("nestro-admin-notifications-seen", refreshSeen);
    return () => window.removeEventListener("nestro-admin-notifications-seen", refreshSeen);
  }, []);

  const visibleItems = useMemo(
    () => items.filter((item) => !seenIds.includes(item.id)),
    [items, seenIds]
  );

  function markSeen(id: string) {
    markNotificationIdsSeen([id]);
    setSeenIds(readSeenNotificationIds());
  }

  function markAllSeen() {
    markNotificationIdsSeen(visibleItems.map((item) => item.id));
    setSeenIds(readSeenNotificationIds());
  }

  if (!ready || visibleItems.length === 0) return null;

  return (
    <Card className="mb-6 border-blue-200 bg-blue-50">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-blue-100 p-2 text-blue-700">
          <Bell className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-semibold text-blue-950">
                {visibleItems.length} action item{visibleItems.length > 1 ? "s" : ""} requiring your
                attention
              </h2>
              <p className="mt-1 text-sm text-blue-800">
                Select an item below to open the relevant page and take action.
              </p>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={markAllSeen}>
              <X className="mr-1 h-4 w-4" />
              Mark all as read
            </Button>
          </div>

          <div className="mt-4 max-h-80 space-y-2 overflow-y-auto">
            {visibleItems.map((item) => {
              const Icon = iconMap[item.type];
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => markSeen(item.id)}
                  className="flex items-center justify-between gap-3 rounded-xl bg-white/80 px-4 py-3 text-sm transition hover:bg-white hover:shadow-sm"
                >
                  <div className="flex items-start gap-2">
                    <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${colorMap[item.type]}`} />
                    <div>
                      <p className="font-medium text-gray-900">{item.title}</p>
                      {item.subtitle && (
                        <p className="mt-1 line-clamp-2 text-gray-600">{item.subtitle}</p>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-gray-400" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bell, ChevronRight, MessageSquare, Package, Wrench, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "nestro_customer_seen_notifications";

type OrderUpdate = {
  id: string;
  orderNumber: string;
  serviceName: string;
  customerMessage: string | null;
};

type MaterialUpdate = {
  id: string;
  orderNumber: string;
  materialName: string;
  customerMessage: string | null;
};

type SupportUpdate = {
  id: string;
  ticketNumber: string;
  subject: string;
};

type NotificationItem = {
  id: string;
  href: string;
  title: string;
  subtitle?: string;
  kind: "service" | "material" | "support";
};

function readSeenIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function writeSeenIds(ids: string[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

export function CustomerNotifications({
  orderUpdates,
  materialUpdates,
  supportReplies,
}: {
  orderUpdates: OrderUpdate[];
  materialUpdates: MaterialUpdate[];
  supportReplies: SupportUpdate[];
}) {
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSeenIds(readSeenIds());
    setReady(true);
  }, []);

  const items = useMemo<NotificationItem[]>(() => {
    const list: NotificationItem[] = [];

    for (const order of orderUpdates) {
      list.push({
        id: `service-${order.id}`,
        href: `/customer/home#order-${order.id}`,
        title: `Service update — ${order.serviceName} (${order.orderNumber})`,
        subtitle: order.customerMessage ?? undefined,
        kind: "service",
      });
    }

    for (const order of materialUpdates) {
      list.push({
        id: `material-${order.id}`,
        href: `/customer/home#material-order-${order.id}`,
        title: `Material update — ${order.materialName} (${order.orderNumber})`,
        subtitle: order.customerMessage ?? undefined,
        kind: "material",
      });
    }

    for (const ticket of supportReplies) {
      list.push({
        id: `support-${ticket.id}`,
        href: `/customer/support/${ticket.id}`,
        title: `Support response — ${ticket.subject}`,
        subtitle: `Ticket ${ticket.ticketNumber}`,
        kind: "support",
      });
    }

    return list;
  }, [orderUpdates, materialUpdates, supportReplies]);

  const visibleItems = useMemo(
    () => items.filter((item) => !seenIds.includes(item.id)),
    [items, seenIds]
  );

  function markSeen(id: string) {
    setSeenIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      writeSeenIds(next);
      return next;
    });
  }

  function markAllSeen() {
    const next = [...new Set([...seenIds, ...visibleItems.map((item) => item.id)])];
    setSeenIds(next);
    writeSeenIds(next);
  }

  if (!ready || visibleItems.length === 0) return null;

  return (
    <Card className="mb-8 border-blue-200 bg-blue-50">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-blue-100 p-2 text-blue-700">
          <Bell className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-semibold text-blue-950">
                {visibleItems.length} new update{visibleItems.length > 1 ? "s" : ""} from the Nestro Team
              </h2>
              <p className="mt-1 text-sm text-blue-800">
                Select an item below to view details and take action.
              </p>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={markAllSeen}>
              <X className="mr-1 h-4 w-4" />
              Mark all as read
            </Button>
          </div>

          <div className="mt-4 space-y-2">
            {visibleItems.map((item) => {
              const Icon =
                item.kind === "service" ? Wrench : item.kind === "material" ? Package : MessageSquare;
              const iconColor =
                item.kind === "service"
                  ? "text-amber-600"
                  : item.kind === "material"
                    ? "text-stone-600"
                    : "text-emerald-600";

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => markSeen(item.id)}
                  className="flex items-center justify-between gap-3 rounded-xl bg-white/80 px-4 py-3 text-sm transition hover:bg-white hover:shadow-sm"
                >
                  <div className="flex items-start gap-2">
                    <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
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

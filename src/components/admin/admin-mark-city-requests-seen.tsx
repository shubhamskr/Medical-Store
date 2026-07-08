"use client";

import { useEffect } from "react";
import {
  cityRequestNotificationId,
  markNotificationIdsSeen,
} from "@/lib/admin-notification-seen";

export function AdminMarkCityRequestsSeen({ requestIds }: { requestIds: string[] }) {
  useEffect(() => {
    markNotificationIdsSeen(requestIds.map(cityRequestNotificationId));
  }, [requestIds]);

  return null;
}

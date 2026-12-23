"use client";

import { useEffect, useState } from "react";
import { getRealtimeSocket } from "@/lib/realtime-badge";

export function useUnreadNotifications(userId?: string | null) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchCount() {
      try {
        const res = await fetch("/api/notifications/unread", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (active && typeof data.count === "number") {
          setCount(data.count);
        }
      } catch {
        // ignore transient network errors
      }
    }

    void fetchCount();

    const sock = getRealtimeSocket();
    const onUnread = (payload?: { count?: number; userId?: string }) => {
      if (!active) return;
      if (payload?.userId && userId && payload.userId !== userId) return;
      if (typeof payload?.count === "number") {
        setCount(payload.count);
      } else {
        void fetchCount();
      }
    };

    sock?.on("notifications:unread", onUnread);
    const interval = window.setInterval(() => void fetchCount(), 15000);

    return () => {
      active = false;
      sock?.off("notifications:unread", onUnread);
      window.clearInterval(interval);
    };
  }, [userId]);

  return { unreadCount: count, setUnreadCount: setCount };
}

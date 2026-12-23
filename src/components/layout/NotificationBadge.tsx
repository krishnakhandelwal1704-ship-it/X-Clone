"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NotificationBadge({
  userId,
  initialUnread = 0,
  inline = false,
}: {
  userId?: string;
  initialUnread?: number;
  inline?: boolean;
}) {
  const pathname = usePathname();
  const [unread, setUnread] = useState(initialUnread);

  useEffect(() => {
    setUnread(initialUnread);
  }, [initialUnread]);

  useEffect(() => {
    if (!userId) return;
    if (pathname === "/notifications") {
      setUnread(0);
      return;
    }

    let active = true;
    fetch("/api/notifications/unread")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && typeof d?.unread === "number") {
          setUnread(d.unread);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [userId, pathname]);

  const content = (
    <span className="inline-flex items-center gap-2 text-[17px] font-semibold text-zinc-950 tracking-tight">
      <span>Notifications</span>
      {unread > 0 && (
        <span className="rounded-full bg-sky-500 px-2 py-0.5 text-xs font-bold text-white">
          {unread}
        </span>
      )}
    </span>
  );

  if (inline) {
    return content;
  }

  return (
    <Link href="/notifications" className="inline-flex items-center gap-2 text-sm font-medium">
      {content}
    </Link>
  );
}

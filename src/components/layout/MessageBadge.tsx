"use client";

import { useEffect, useState } from "react";

export function MessageBadge({ userId }: { userId?: string }) {
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!userId) return;
    let active = true;

    const load = () => {
      fetch("/api/messages/unread")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (active && typeof d?.unread === "number") {
            setUnread(d.unread);
          }
        })
        .catch(() => {});
    };

    load();
    const id = setInterval(load, 10000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [userId]);

  if (unread <= 0) return null;

  return (
    <span className="ml-auto rounded-full bg-sky-500 px-2 py-0.5 text-xs font-bold text-white">
      {unread > 99 ? "99+" : unread}
    </span>
  );
}

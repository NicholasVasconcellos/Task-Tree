"use client";

import { useEffect, useState } from "react";
import { getUnreadCount } from "@task-tree/shared/src/queries/notifications";

export default function NotificationBadge() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let mounted = true;
    async function fetchUnreadCount() {
      try {
        const unread = await getUnreadCount();
        if (mounted) setCount(unread);
      } catch {
        // silently ignore fetch errors
      }
    }
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  if (count === 0) return null;

  return (
    <span className="inline-flex items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold min-w-[20px] h-5 px-1">
      {count > 99 ? "99+" : count}
    </span>
  );
}

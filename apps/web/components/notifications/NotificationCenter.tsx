"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Notification } from "@task-tree/shared";
import { getNotifications, markAsRead, markAllAsRead } from "@task-tree/shared";

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    let mounted = true;
    async function fetchNotifications() {
      try {
        const data = await getNotifications();
        if (mounted) setNotifications(data);
      } catch {
        // silently ignore
      } finally {
        if (mounted) setLoading(false);
      }
    }
    fetchNotifications();
    return () => {
      mounted = false;
    };
  }, []);

  const handleMarkAsRead = async (id: string) => {
    await markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
    );
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const handleClick = (notification: Notification) => {
    if (!notification.is_read) {
      handleMarkAsRead(notification.id);
    }
    if (notification.object_type && notification.object_id) {
      const path = `/${notification.object_type}s/${notification.object_id}`;
      router.push(path);
    }
  };

  if (loading) {
    return <div className="p-4 text-ink-dim">Loading notifications...</div>;
  }

  return (
    <div className="w-full max-w-md">
      <div className="flex items-center justify-between p-4 border-b border-rule">
        <h2 className="text-lg font-semibold">Notifications</h2>
        <button
          onClick={handleMarkAllAsRead}
          className="text-sm text-accent hover:opacity-80"
        >
          Mark all as read
        </button>
      </div>

      <div className="divide-y divide-rule">
        {notifications.length === 0 ? (
          <div className="p-4 text-ink-dim text-center">No notifications</div>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification.id}
              onClick={() => handleClick(notification)}
              className={`p-4 cursor-pointer hover:bg-panel ${
                !notification.is_read ? "bg-accent/5 font-medium" : ""
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p
                    className={`text-sm ${!notification.is_read ? "text-ink font-semibold" : "text-ink-dim"}`}
                  >
                    {notification.title}
                  </p>
                  {notification.message && (
                    <p className="text-xs text-ink-dim mt-1">
                      {notification.message}
                    </p>
                  )}
                  <p className="text-xs text-ink-mute mt-1">
                    {new Date(notification.created_at).toLocaleString()}
                  </p>
                </div>
                {!notification.is_read && (
                  <span className="w-2 h-2 rounded-full bg-accent mt-1.5 ml-2 flex-shrink-0" />
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

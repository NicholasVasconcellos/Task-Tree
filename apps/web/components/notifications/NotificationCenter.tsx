"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Notification } from "@task-tree/shared/src/types/notification";
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
} from "@task-tree/shared/src/queries/notifications";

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
    return <div className="p-4 text-gray-500">Loading notifications...</div>;
  }

  return (
    <div className="w-full max-w-md">
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-lg font-semibold">Notifications</h2>
        <button
          onClick={handleMarkAllAsRead}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          Mark all as read
        </button>
      </div>

      <div className="divide-y">
        {notifications.length === 0 ? (
          <div className="p-4 text-gray-500 text-center">
            No notifications
          </div>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification.id}
              onClick={() => handleClick(notification)}
              className={`p-4 cursor-pointer hover:bg-gray-50 ${
                !notification.is_read ? "bg-blue-50 font-medium" : ""
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p
                    className={`text-sm ${!notification.is_read ? "text-gray-900 font-semibold" : "text-gray-700"}`}
                  >
                    {notification.title}
                  </p>
                  {notification.message && (
                    <p className="text-xs text-gray-500 mt-1">
                      {notification.message}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(notification.created_at).toLocaleString()}
                  </p>
                </div>
                {!notification.is_read && (
                  <span className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 ml-2 flex-shrink-0" />
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

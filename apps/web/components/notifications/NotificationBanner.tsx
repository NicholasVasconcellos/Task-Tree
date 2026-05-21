"use client";

import { useEffect, useState } from "react";
import type { Notification } from "@task-tree/shared";

interface NotificationBannerProps {
  notification?: Notification | null;
  autoHideMs?: number;
  onDismiss?: () => void;
}

export default function NotificationBanner({
  notification,
  autoHideMs = 5000,
  onDismiss,
}: NotificationBannerProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (notification) {
      setVisible(true);
      const timeout = setTimeout(() => {
        setVisible(false);
        onDismiss?.();
      }, autoHideMs);
      return () => clearTimeout(timeout);
    }
  }, [notification, autoHideMs, onDismiss]);

  const handleClose = () => {
    setVisible(false);
    onDismiss?.();
  };

  if (!visible || !notification) return null;

  return (
    <div className="fixed top-4 right-4 z-50 max-w-sm bg-paper border border-rule rounded-lg shadow-card p-4 animate-slide-in">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-semibold text-ink">
            {notification.title}
          </p>
          {notification.message && (
            <p className="text-sm text-ink-dim mt-1">{notification.message}</p>
          )}
        </div>
        <button
          onClick={handleClose}
          className="ml-3 text-ink-mute hover:text-ink"
          aria-label="Dismiss"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

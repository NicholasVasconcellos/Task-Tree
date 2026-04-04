import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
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

  const handlePress = (notification: Notification) => {
    if (!notification.is_read) {
      handleMarkAsRead(notification.id);
    }
    if (notification.object_type && notification.object_id) {
      const path = `/${notification.object_type}s/${notification.object_id}`;
      router.push(path as never);
    }
  };

  const renderItem = ({ item }: { item: Notification }) => (
    <TouchableOpacity
      style={[styles.item, !item.is_read && styles.unread]}
      onPress={() => handlePress(item)}
    >
      <View style={styles.itemContent}>
        <Text
          style={[styles.title, !item.is_read && styles.unreadText]}
        >
          {item.title}
        </Text>
        {item.message && (
          <Text style={styles.message}>{item.message}</Text>
        )}
        <Text style={styles.time}>
          {new Date(item.created_at).toLocaleString()}
        </Text>
      </View>
      {!item.is_read && <View style={styles.dot} />}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Loading notifications...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.heading}>Notifications</Text>
        <TouchableOpacity onPress={handleMarkAllAsRead}>
          <Text style={styles.markAllRead}>Mark all as read</Text>
        </TouchableOpacity>
      </View>
      {notifications.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>No notifications</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  heading: {
    fontSize: 18,
    fontWeight: "600",
  },
  markAllRead: {
    fontSize: 14,
    color: "#2563EB",
  },
  item: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  unread: {
    backgroundColor: "#EFF6FF",
  },
  itemContent: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    color: "#374151",
  },
  unreadText: {
    fontWeight: "600",
    color: "#111827",
  },
  message: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
  },
  time: {
    fontSize: 11,
    color: "#9CA3AF",
    marginTop: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#3B82F6",
    marginTop: 6,
    marginLeft: 8,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  emptyText: {
    color: "#6B7280",
  },
});

import { create } from "zustand";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

interface NotificationState {
  notifications: NotificationItem[];
  unreadCount: number;

  addNotification: (notification: NotificationItem) => void;

  markAllAsRead: () => void;

  removeNotification: (id: string) => void;

  loadNotifications: () => void;
}

export const useNotificationStore = create<NotificationState>(
  (set, get) => ({
    notifications: [],
    unreadCount: 0,

    loadNotifications: () => {
      if (typeof window === "undefined") return;

      const storedNotifications = JSON.parse(
        localStorage.getItem("notifications") || "[]"
      );

      const unread = storedNotifications.filter(
        (n: NotificationItem) => !n.read
      ).length;

      set({
        notifications: storedNotifications,
        unreadCount: unread,
      });
    },

    addNotification: (notification) => {
      const updatedNotifications = [
        notification,
        ...get().notifications,
      ];

      localStorage.setItem(
        "notifications",
        JSON.stringify(updatedNotifications)
      );

      set({
        notifications: updatedNotifications,
        unreadCount: updatedNotifications.filter(
          (n) => !n.read
        ).length,
      });
    },

    markAllAsRead: () => {
      const updatedNotifications = get().notifications.map((n) => ({
        ...n,
        read: true,
      }));

      localStorage.setItem(
        "notifications",
        JSON.stringify(updatedNotifications)
      );

      set({
        notifications: updatedNotifications,
        unreadCount: 0,
      });
    },

    removeNotification: (id) => {
      const updatedNotifications = get().notifications.filter(
        (n) => n.id !== id
      );

      localStorage.setItem(
        "notifications",
        JSON.stringify(updatedNotifications)
      );

      set({
        notifications: updatedNotifications,
        unreadCount: updatedNotifications.filter(
          (n) => !n.read
        ).length,
      });
    },
  })
);
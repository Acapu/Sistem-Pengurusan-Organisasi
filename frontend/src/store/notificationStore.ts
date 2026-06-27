import { create } from 'zustand';
import { Notification } from '../types';
import { users } from '../services/api';

interface NotificationStore {
  items: Notification[];
  unreadCount: number;
  loading: boolean;
  fetch: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  items: [],
  unreadCount: 0,
  loading: false,

  fetch: async () => {
    set({ loading: true });
    try {
      const data = await users.notifications();
      set({ items: data, unreadCount: data.filter(n => !n.read).length });
    } finally {
      set({ loading: false });
    }
  },

  markRead: async (id: string) => {
    await users.markNotificationRead(id);
    set(s => ({
      items: s.items.map(n => n.id === id ? { ...n, read: true } : n),
      unreadCount: Math.max(0, s.unreadCount - 1),
    }));
  },

  markAllRead: async () => {
    await users.markAllNotificationsRead();
    set(s => ({
      items: s.items.map(n => ({ ...n, read: true })),
      unreadCount: 0,
    }));
  },
}));

import { create } from 'zustand';

const MAX_NOTIFICATIONS = 50;
const DEDUP_WINDOW_MS = 2000;

export interface AppNotification {
  id: string;
  type: string;
  message: string;
  entityId?: string;
  entityType?: 'task' | 'project' | 'organization';
  actorId?: string;
  createdAt: string;
  read: boolean;
}

interface NotificationState {
  organizationId: string | null;
  notifications: AppNotification[];
  unreadCount: number;
  setNotifications: (organizationId: string, notifications: AppNotification[]) => void;
  addNotification: (n: AppNotification) => void;
  markAllRead: () => void;
  clearNotifications: () => void;
}

export const useNotificationStore = create<NotificationState>()((set, get) => ({
  organizationId: null,
  notifications: [],
  unreadCount: 0,

  setNotifications: (organizationId, notifications) => set((state) => {
    const live = state.organizationId === organizationId ? state.notifications : [];
    const merged = [...live, ...notifications].filter((item, index, all) =>
      all.findIndex((candidate) => candidate.id === item.id) === index,
    ).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, MAX_NOTIFICATIONS);
    return { organizationId, notifications: merged, unreadCount: merged.filter((item) => !item.read).length };
  }),

  addNotification: (n) => {
    const { notifications } = get();
    if (notifications.some((existing) => existing.id === n.id)) return;

    // Dedup: same type + entityId within window
    const isDuplicate = notifications.some(
      (existing) =>
        existing.type === n.type &&
        existing.entityId === n.entityId &&
        Date.now() - new Date(existing.createdAt).getTime() < DEDUP_WINDOW_MS,
    );
    if (isDuplicate) return;

    const updated = [n, ...notifications].slice(0, MAX_NOTIFICATIONS);
    set({
      notifications: updated,
      unreadCount: updated.filter((x) => !x.read).length,
    });
  },

  markAllRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0,
    }));
  },

  clearNotifications: () =>
    set({ organizationId: null, notifications: [], unreadCount: 0 }),
}));

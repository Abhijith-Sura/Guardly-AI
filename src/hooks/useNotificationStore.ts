import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Notification {
    id: string;
    type: 'violation' | 'warning' | 'info' | 'success';
    title: string;
    message: string;
    timestamp: Date;
    read: boolean;
    actionUrl?: string;
}

interface NotificationStore {
    notifications: Notification[];
    unreadCount: number;
    addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
    markAsRead: (id: string) => void;
    markAllAsRead: () => void;
    clearNotification: (id: string) => void;
    clearAll: () => void;
}

export const useNotificationStore = create<NotificationStore>()(
    persist(
        (set, get) => ({
            notifications: [],
            unreadCount: 0,

            addNotification: (notification) => {
                const newNotification: Notification = {
                    ...notification,
                    id: crypto.randomUUID(),
                    timestamp: new Date(),
                    read: false,
                };

                set((state) => ({
                    notifications: [newNotification, ...state.notifications].slice(0, 50), // Keep last 50
                    unreadCount: state.unreadCount + 1,
                }));

                // Show browser notification if permission granted
                if (typeof window !== 'undefined' && 'Notification' in window) {
                    if (Notification.permission === 'granted') {
                        new Notification(notification.title, {
                            body: notification.message,
                            icon: '/favicon.png',
                            badge: '/favicon.png',
                            tag: newNotification.id,
                        });
                    }
                }
            },

            markAsRead: (id) => {
                set((state) => {
                    const notification = state.notifications.find((n) => n.id === id);
                    if (!notification || notification.read) return state;

                    return {
                        notifications: state.notifications.map((n) =>
                            n.id === id ? { ...n, read: true } : n
                        ),
                        unreadCount: Math.max(0, state.unreadCount - 1),
                    };
                });
            },

            markAllAsRead: () => {
                set((state) => ({
                    notifications: state.notifications.map((n) => ({ ...n, read: true })),
                    unreadCount: 0,
                }));
            },

            clearNotification: (id) => {
                set((state) => {
                    const notification = state.notifications.find((n) => n.id === id);
                    return {
                        notifications: state.notifications.filter((n) => n.id !== id),
                        unreadCount: notification && !notification.read
                            ? Math.max(0, state.unreadCount - 1)
                            : state.unreadCount,
                    };
                });
            },

            clearAll: () => {
                set({ notifications: [], unreadCount: 0 });
            },
        }),
        {
            name: 'guardly-notifications',
            partialize: (state) => ({
                notifications: state.notifications.slice(0, 20), // Persist last 20
            }),
        }
    )
);

// Helper to request notification permission
export async function requestNotificationPermission(): Promise<boolean> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
        return false;
    }

    if (Notification.permission === 'granted') {
        return true;
    }

    if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        return permission === 'granted';
    }

    return false;
}

// Helper to send audit notifications
export function sendAuditNotification(
    store: NotificationStore,
    summary: {
        violations: number;
        warnings: number;
        compliant: number;
    }
) {
    if (summary.violations > 0) {
        store.addNotification({
            type: 'violation',
            title: '⚠️ Audit Found Violations',
            message: `${summary.violations} violations detected requiring immediate attention.`,
            actionUrl: '/master-agent',
        });
    } else if (summary.warnings > 0) {
        store.addNotification({
            type: 'warning',
            title: '📋 Audit Completed with Warnings',
            message: `${summary.warnings} warnings found. Review recommended.`,
            actionUrl: '/master-agent',
        });
    } else {
        store.addNotification({
            type: 'success',
            title: '✅ Audit Passed',
            message: `All ${summary.compliant} checks passed. Great compliance!`,
            actionUrl: '/master-agent',
        });
    }
}

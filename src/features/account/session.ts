import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface SessionUser { name: string; email: string; since?: number }

interface SessionState {
  user: SessionUser | null;
  notifications: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  setNotifications: (v: boolean) => void;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const nameFromEmail = (email: string) => {
  const base = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
  return base.replace(/\b\w/g, (c) => c.toUpperCase()) || 'Cliente';
};

export const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      user: null,
      notifications: true,
      login: async (email) => {
        await wait(250);
        set({ user: { name: nameFromEmail(email), email: email.trim().toLowerCase(), since: Date.now() } });
      },
      register: async (name, email) => {
        await wait(300);
        set({ user: { name: name.trim(), email: email.trim().toLowerCase(), since: Date.now() } });
      },
      logout: () => set({ user: null }),
      setNotifications: (notifications) => set({ notifications }),
    }),
    { name: 'tienda-ropa-session', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join('') || '?';

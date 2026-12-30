import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const KEY = 'url-shortener';

// Після виходу запис видаляємо повністю, а не лишаємо порожнім.
const storage = {
  getItem: (key) => JSON.parse(localStorage.getItem(key)),
  setItem: (key, value) =>
    value.state.user
      ? localStorage.setItem(key, JSON.stringify(value))
      : localStorage.removeItem(key),
  removeItem: (key) => localStorage.removeItem(key),
};

/**
 * Токен лежить в httpOnly cookie, скрипти його не бачать. Тут лише дані користувача:
 * за ними сайт одразу після відкриття знає, яку сторінку показати.
 */
export const useAuth = create(
  persist(
    (set) => ({
      user: null,
      // Куди вести з приватної сторінки, коли користувача вже немає.
      exitPath: '/auth/login',
      signIn: (user) => set({ user, exitPath: '/auth/login' }),
      signOut: () => set({ user: null, exitPath: '/' }),
      endSession: () => set({ user: null, exitPath: '/auth/login' }),
    }),
    { name: KEY, storage, partialize: ({ user }) => ({ user }) },
  ),
);

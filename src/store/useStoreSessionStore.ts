import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const MOCK_DEVICE_ID =
  typeof sessionStorage !== 'undefined' && sessionStorage.getItem('kiosk-device-id')
    ? (sessionStorage.getItem('kiosk-device-id') as string)
    : (() => {
        const id = `KIOSK-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem('kiosk-device-id', id);
        }
        return id;
      })();

export function getKioskDeviceId(): string {
  return MOCK_DEVICE_ID;
}

interface StoreSessionState {
  storeId: string | null;
  storeName: string | null;
  loggedInAt: number | null;
  login: (storeId: string, storeName: string) => void;
  logout: () => void;
}

export const useStoreSessionStore = create<StoreSessionState>()(
  persist(
    (set) => ({
      storeId: null,
      storeName: null,
      loggedInAt: null,
      login: (storeId, storeName) =>
        set({ storeId, storeName, loggedInAt: Date.now() }),
      logout: () => set({ storeId: null, storeName: null, loggedInAt: null }),
    }),
    {
      name: 'kiosk-store-session',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        storeId: state.storeId,
        storeName: state.storeName,
        loggedInAt: state.loggedInAt,
      }),
    }
  )
);

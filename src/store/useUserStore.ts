import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Address } from '../types';

interface UserState {
  address: Address | null;
  setAddress: (address: Address) => void;
  clearAddress: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      address: null,
      setAddress: (address) => set({ address }),
      clearAddress: () => set({ address: null }),
    }),
    {
      name: 'kiosk-user',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ address: state.address }),
    }
  )
);

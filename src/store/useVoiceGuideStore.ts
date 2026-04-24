import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface VoiceGuideState {
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
  toggle: () => void;
}

export const useVoiceGuideStore = create<VoiceGuideState>()(
  persist(
    (set, get) => ({
      enabled: false,
      setEnabled: (enabled) => set({ enabled }),
      toggle: () => set({ enabled: !get().enabled }),
    }),
    {
      name: 'kiosk-voice-guide',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (s) => ({ enabled: s.enabled }),
    }
  )
);

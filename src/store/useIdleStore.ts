import { create } from 'zustand';

interface IdleState {
  lastInteractionAt: number;
  touch: () => void;
  reset: () => void;
}

export const useIdleStore = create<IdleState>((set) => ({
  lastInteractionAt: Date.now(),
  touch: () => set({ lastInteractionAt: Date.now() }),
  reset: () => set({ lastInteractionAt: Date.now() }),
}));

import { create } from 'zustand';
import type { Step } from '../engine/types';
import type { StackItem } from '../engine/stack';
import type { QueueItem } from '../engine/queue';

// per-tab snapshot kept so switching tabs does not lose the walkthrough
type TabSnapshot = {
  steps: Step[];
  pseudocode: readonly string[];
  currentStep: number;
  capacity: number;
};

type State = {
  steps: Step[];
  pseudocode: readonly string[];
  capacity: number;
  currentStep: number;
  isPlaying: boolean;
  speed: number;
  // stack contents
  stackItems: StackItem[];
  // queue contents
  queueItems: QueueItem[];
  queueFront: number;
  queueRear: number;
  // saved state per structure tab
  savedTabs: Record<string, TabSnapshot>;
};

type Actions = {
  loadSteps: (steps: Step[], pseudocode: readonly string[]) => void;
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  play: () => void;
  pause: () => void;
  setSpeed: (speed: number) => void;
  setCapacity: (capacity: number) => void;
  setStackItems: (items: StackItem[]) => void;
  setQueue: (items: QueueItem[], front: number, rear: number) => void;
  switchTab: (from: string, to: string) => void;
};

export const usePlaygroundStore = create<State & Actions>((set, get) => ({
  steps: [],
  pseudocode: [],
  capacity: 8,
  currentStep: 0,
  isPlaying: false,
  speed: 1,
  stackItems: [],
  queueItems: [],
  queueFront: 0,
  queueRear: -1,
  savedTabs: {},

  loadSteps: (steps, pseudocode) => set({ steps, pseudocode, currentStep: 0, isPlaying: false }),

  next: () => {
    const { currentStep, steps } = get();
    if (currentStep >= steps.length - 1) {
      set({ isPlaying: false });
      return;
    }
    const next = currentStep + 1;
    set({ currentStep: next, isPlaying: next < steps.length - 1 ? get().isPlaying : false });
  },

  prev: () => {
    const { currentStep } = get();
    if (currentStep > 0) set({ currentStep: currentStep - 1 });
  },

  goTo: (index) => {
    const { steps } = get();
    const clamped = Math.max(0, Math.min(index, steps.length - 1));
    set({ currentStep: clamped });
  },

  play: () => {
    const { steps, currentStep } = get();
    if (steps.length > 0 && currentStep >= steps.length - 1) {
      set({ currentStep: 0, isPlaying: true });
      return;
    }
    set({ isPlaying: true });
  },

  pause: () => set({ isPlaying: false }),

  setSpeed: (speed) => set({ speed }),

  setCapacity: (capacity) => set({ capacity }),

  setStackItems: (items) => set({ stackItems: items }),

  setQueue: (items, front, rear) => set({ queueItems: items, queueFront: front, queueRear: rear }),

  // save the old tab's walkthrough, then restore (or start) the new tab's
  switchTab: (from, to) => {
    const { steps, pseudocode, currentStep, capacity, savedTabs } = get();

    const saved: Record<string, TabSnapshot> = {
      ...savedTabs,
      [from]: { steps, pseudocode, currentStep, capacity },
    };

    const next = saved[to] ?? { steps: [], pseudocode: [], currentStep: 0, capacity: 8 };

    set({ ...next, savedTabs: saved, isPlaying: false });
  },
}));

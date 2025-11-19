/**
 * Zustand store for global time state
 * Integrates TimeCrankController with React state management
 */

import { create } from 'zustand';
import { TimeCrankController } from './timeCrankController';

interface TimeStore {
  currentTime: number;
  controller: TimeCrankController;
  setTime: (timestamp: number) => void;
  animateToTime: (timestamp: number, duration: number) => void;
  play: (speed?: number) => void;
  pause: () => void;
  reset: () => void;
}

// Create singleton controller instance
const controller = new TimeCrankController(Date.now());

export const useTimeStore = create<TimeStore>((set) => {
  // Subscribe to controller changes and update store
  controller.onTimeChange((time) => {
    set({ currentTime: time });
  });

  return {
    currentTime: controller.currentTime,
    controller,
    setTime: (timestamp: number) => {
      controller.setTime(timestamp);
    },
    animateToTime: (timestamp: number, duration: number) => {
      controller.animateToTime(timestamp, duration);
    },
    play: (speed: number = 1) => {
      controller.play(speed);
    },
    pause: () => {
      controller.pause();
    },
    reset: () => {
      controller.reset();
    },
  };
});

import { useSyncExternalStore } from 'react';

export const DAILY_CAFFEINE_LIMIT_MG = 400;

export type BrewSessionState = {
  caffeineMgToday: number;
  cupsBrewedToday: number;
  lastBrewedName: string | null;
};

let state: BrewSessionState = {
  caffeineMgToday: 0,
  cupsBrewedToday: 0,
  lastBrewedName: null,
};

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

/**
 * Lightweight session store tracking daily cups brewed and caffeine intake.
 */
export const brewSession = {
  getSnapshot: () => state,
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  logBrew: (recipeName: string, caffeineMg: number, cups = 1) => {
    state = {
      caffeineMgToday: state.caffeineMgToday + Math.round(caffeineMg),
      cupsBrewedToday: state.cupsBrewedToday + cups,
      lastBrewedName: recipeName,
    };
    emit();
  },
  resetToday: () => {
    state = {
      caffeineMgToday: 0,
      cupsBrewedToday: 0,
      lastBrewedName: null,
    };
    emit();
  },
};

export function useBrewSession() {
  return useSyncExternalStore(brewSession.subscribe, brewSession.getSnapshot);
}

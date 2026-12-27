import type { StateStorage } from 'zustand/middleware';

export const STORAGE_FAILED_EVENT = 'xilvora:storage-failed';

/** localStorage that reports a full or blocked store instead of breaking the action in progress. */
export const browserStorage: StateStorage = {
  getItem: (name) => {
    try {
      return window.localStorage.getItem(name);
    } catch (error: unknown) {
      console.warn('Browser storage cannot be read', error);
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value);
    } catch (error: unknown) {
      console.warn('Browser storage cannot be written', error);
      window.dispatchEvent(new Event(STORAGE_FAILED_EVENT));
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name);
    } catch (error: unknown) {
      console.warn('Browser storage cannot be changed', error);
    }
  },
};

interface PersistedStore {
  getInitialState: () => unknown;
  setState: (state: never, replace: true) => void;
  persist: { getOptions: () => { name?: string }; rehydrate: () => Promise<void> | void };
}

/** Takes over changes made in other tabs, so an old tab cannot write outdated data back. */
export function followOtherTabs(store: PersistedStore): void {
  window.addEventListener('storage', (event) => {
    if (event.key !== null && event.key !== store.persist.getOptions().name) return;
    if (event.key === null || event.newValue === null) {
      // Another tab deleted the data: start fresh instead of writing this tab's copy back.
      store.setState(store.getInitialState() as never, true);
    } else {
      void store.persist.rehydrate();
    }
  });
}

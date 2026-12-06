import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

// Node 25 mengekspos localStorage eksperimental yang menimpa localStorage jsdom
// ketika berjalan tanpa --localstorage-file. Gunakan Storage in-memory agar test
// tidak bergantung pada perilaku Node tersebut.
const memory = new Map<string, string>();

const memoryStorage: Storage = {
  get length() {
    return memory.size;
  },
  clear() {
    memory.clear();
  },
  getItem(key: string) {
    return memory.get(String(key)) ?? null;
  },
  key(index: number) {
    return Array.from(memory.keys())[index] ?? null;
  },
  removeItem(key: string) {
    memory.delete(String(key));
  },
  setItem(key: string, value: string) {
    memory.set(String(key), String(value));
  },
};

Object.defineProperty(window, 'localStorage', {
  configurable: true,
  value: memoryStorage,
});

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.classList.remove('dark');
  window.history.replaceState(null, '', '/');
});

afterEach(() => {
  cleanup();
});

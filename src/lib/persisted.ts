"use client";

import { useSyncExternalStore } from "react";

/** A small localStorage-backed store that stays in sync across components and browser tabs. */
export function createPersisted<T>(key: string, initial: T, valid: (value: unknown) => value is T) {
  let value = initial;
  let loaded = false;
  const listeners = new Set<() => void>();

  const read = () => {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
      value = valid(parsed) ? parsed : initial;
    } catch {
      value = initial;
    }
  };
  const snapshot = () => {
    if (!loaded) { loaded = true; read(); }
    return value;
  };
  const emit = () => listeners.forEach((l) => l());

  return {
    use: () => useSyncExternalStore(
      (listener) => {
        listeners.add(listener);
        const onStorage = (e: StorageEvent) => { if (e.key === key || e.key === null) { read(); emit(); } };
        window.addEventListener("storage", onStorage);
        return () => { listeners.delete(listener); window.removeEventListener("storage", onStorage); };
      },
      snapshot,
      () => initial,
    ),
    set(update: T | ((current: T) => T)) {
      value = typeof update === "function" ? (update as (c: T) => T)(snapshot()) : update;
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: keep it for this visit */ }
      emit();
    },
  };
}

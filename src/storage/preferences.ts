import { useSyncExternalStore } from "react";

type Preferences = {
  muted: boolean;
  masterVolume: number;
  effectsVolume: number;
  voiceVolume: number;
  reduceMotion: boolean;
  captions: boolean;
};

const key = "dtrc.preferences";
const defaults: Preferences = {
  muted: true,
  masterVolume: 0.7,
  effectsVolume: 0.6,
  voiceVolume: 0.8,
  reduceMotion: false,
  captions: true,
};

function readPreferences(): Preferences {
  try {
    const saved: Partial<Preferences> = JSON.parse(localStorage.getItem(key) ?? "{}") ?? {};
    const volume = (value: unknown, fallback: number) =>
      typeof value === "number" && Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : fallback;
    return {
      muted: typeof saved.muted === "boolean" ? saved.muted : defaults.muted,
      masterVolume: volume(saved.masterVolume, defaults.masterVolume),
      effectsVolume: volume(saved.effectsVolume, defaults.effectsVolume),
      voiceVolume: volume(saved.voiceVolume, defaults.voiceVolume),
      reduceMotion: saved.reduceMotion === true,
      captions: saved.captions !== false,
    };
  } catch {
    return defaults;
  }
}

let preferences = readPreferences();
const listeners = new Set<() => void>();

export function getPreferences() { return preferences; }

export function updatePreferences(changes: Partial<Preferences>) {
  preferences = { ...preferences, ...changes };
  try { localStorage.setItem(key, JSON.stringify(preferences)); } catch { /* Keep in-memory settings. */ }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function usePreferences() {
  return useSyncExternalStore(subscribe, getPreferences, () => defaults);
}

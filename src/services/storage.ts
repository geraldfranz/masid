import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { parseProgress, type Progress } from '../core/progress';

const KEY = 'masid.progress';

/** The Android app saves with Preferences, because Android may clear a web view's own storage. */
const isApp = Capacitor.isNativePlatform();

export async function loadProgress(): Promise<Progress> {
  try {
    return parseProgress(isApp ? (await Preferences.get({ key: KEY })).value : localStorage.getItem(KEY));
  } catch {
    return parseProgress(null);
  }
}

export async function saveProgress(progress: Progress): Promise<void> {
  const value = JSON.stringify(progress);
  try {
    if (isApp) await Preferences.set({ key: KEY, value });
    else localStorage.setItem(KEY, value);
  } catch {
    // Storage is blocked or full: the game still works, only without saving.
  }
}

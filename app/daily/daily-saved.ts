"use client";

// 我的收藏 (ChatGPT design): bookmarks kept on this phone only, no account.
import { useSyncExternalStore } from "react";

const KEY = "zolacoco.daily.bookmarks.v1";
const listeners = new Set<() => void>();
let cache: string | null = null;

function read(): string {
  try { return localStorage.getItem(KEY) ?? "[]"; } catch { return cache ?? "[]"; }
}

export function savedIds(raw: string): Set<string> {
  try {
    const ids = JSON.parse(raw);
    return new Set(Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : []);
  } catch {
    return new Set();
  }
}

export function useSaved() {
  const raw = useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, read, () => "[]");
  return savedIds(raw);
}

/** Saves or un-saves a post; answers whether it is saved now and whether the phone kept it. */
export function toggleSaved(id: string) {
  const ids = savedIds(read());
  if (ids.has(id)) ids.delete(id); else ids.add(id);
  const raw = JSON.stringify([...ids]);
  let stored = true;
  try { localStorage.setItem(KEY, raw); } catch { stored = false; cache = raw; }
  listeners.forEach((fn) => fn());
  return { on: ids.has(id), stored };
}

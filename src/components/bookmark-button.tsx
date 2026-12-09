"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "signal-ledger:saved-stories";

function readSavedStories(): string[] {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function subscribeToSavedStories(callback: () => void) {
  window.addEventListener("signal-ledger:saved", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("signal-ledger:saved", callback);
    window.removeEventListener("storage", callback);
  };
}

export function BookmarkButton({ storyId }: { storyId: string }) {
  const saved = useSyncExternalStore(
    subscribeToSavedStories,
    () => readSavedStories().includes(storyId),
    () => false,
  );

  function toggleSaved() {
    const current = readSavedStories();
    const next = current.includes(storyId)
      ? current.filter((id) => id !== storyId)
      : [...current, storyId];

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      return;
    }
    window.dispatchEvent(new Event("signal-ledger:saved"));
  }

  return (
    <button
      className="save-button"
      type="button"
      onClick={toggleSaved}
      aria-pressed={saved}
      aria-label={saved ? "Remove story from saved items" : "Save story"}
      title={saved ? "Remove from saved" : "Save story"}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6.75 4.75h10.5v15l-5.25-3.5-5.25 3.5z" />
      </svg>
      <span>{saved ? "Saved" : "Save"}</span>
    </button>
  );
}

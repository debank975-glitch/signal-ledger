"use client";

import { useEffect, useState } from "react";
import { StoryCard } from "@/components/story-card";
import { demoStories } from "@/lib/content";

const STORAGE_KEY = "signal-ledger:saved-stories";

function getSavedIds(): string[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export function SavedStories() {
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    const refresh = () => setSavedIds(getSavedIds());
    refresh();
    window.addEventListener("signal-ledger:saved", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("signal-ledger:saved", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const savedStories = demoStories.filter((story) => savedIds.includes(story.id));

  if (!savedStories.length) {
    return (
      <p className="empty-state">
        You have no saved demo stories. Use the Save control on a story card;
        saved items stay in this browser.
      </p>
    );
  }

  return (
    <div className="saved-list">
      {savedStories.map((story) => <StoryCard key={story.id} story={story} variant="compact" />)}
    </div>
  );
}

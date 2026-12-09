"use client";

import { useEffect, useState } from "react";

export function ArticleTools({
  title,
  summary,
}: {
  title: string;
  summary: string;
}) {
  const [message, setMessage] = useState("");
  const [listening, setListening] = useState(false);

  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  function changeTextSize(direction: -1 | 0 | 1) {
    const article = document.getElementById("article-copy");
    if (!article) return;

    const current = Number(article.dataset.textScale ?? "1");
    const next =
      direction === 0
        ? 1
        : Number(Math.min(1.3, Math.max(0.9, current + direction * 0.1)).toFixed(1));
    article.dataset.textScale = String(next);
    setMessage(`Text size ${Math.round(next * 100)} percent.`);
  }

  async function shareStory() {
    const shareData = { title, url: window.location.href };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        setMessage("Story shared.");
        return;
      }
      await navigator.clipboard.writeText(window.location.href);
      setMessage("Story link copied.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setMessage("Could not share or copy the link in this browser.");
    }
  }

  function toggleListening() {
    if (!("speechSynthesis" in window)) {
      setMessage("Text-to-speech is not supported in this browser.");
      return;
    }

    if (listening) {
      window.speechSynthesis.cancel();
      setListening(false);
      setMessage("Reading stopped.");
      return;
    }

    const utterance = new SpeechSynthesisUtterance(`${title}. ${summary}`);
    utterance.onend = () => setListening(false);
    utterance.onerror = () => {
      setListening(false);
      setMessage("Text-to-speech could not read this summary.");
    };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setListening(true);
    setMessage("Reading the demo summary.");
  }

  return (
    <div className="article-tools" aria-label="Reading tools">
      <button type="button" onClick={() => changeTextSize(-1)} aria-label="Decrease article text size">A−</button>
      <button type="button" onClick={() => changeTextSize(0)} aria-label="Reset article text size">A</button>
      <button type="button" onClick={() => changeTextSize(1)} aria-label="Increase article text size">A+</button>
      <button type="button" onClick={toggleListening}>{listening ? "Stop listening" : "Listen"}</button>
      <button type="button" onClick={shareStory}>Share</button>
      <span className="visually-hidden" role="status" aria-live="polite">{message}</span>
    </div>
  );
}

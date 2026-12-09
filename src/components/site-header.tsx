"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { categories, demoStories } from "@/lib/content";

export function SiteHeader() {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem("signal-ledger:theme");
      if (savedTheme === "light" || savedTheme === "dark") {
        document.documentElement.dataset.theme = savedTheme;
      }
    } catch {
      document.documentElement.removeAttribute("data-theme");
    }
  }, []);

  const suggestions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    return demoStories
      .filter((story) => story.title.toLowerCase().includes(normalized))
      .slice(0, 3);
  }, [query]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    if (value) router.push(`/search?q=${encodeURIComponent(value)}`);
  }

  function toggleTheme() {
    const root = document.documentElement;
    const nextTheme =
      root.dataset.theme === "dark"
        ? "light"
        : root.dataset.theme === "light"
          ? "dark"
          : window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "light"
            : "dark";
    root.dataset.theme = nextTheme;
    try {
      window.localStorage.setItem("signal-ledger:theme", nextTheme);
    } catch {
      // The selected theme remains active for this page view.
    }
  }

  return (
    <header className="site-header">
      <div className="header-top page-width">
        <Link className="wordmark" href="/" aria-label="Signal Ledger home">
          <span className="wordmark__symbol" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>Signal <b>Ledger</b></span>
        </Link>

        <form className="search-form" role="search" onSubmit={submitSearch}>
          <label className="visually-hidden" htmlFor="site-search">Search stories</label>
          <input
            id="site-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={(event) => {
              if (!event.currentTarget.form?.contains(event.relatedTarget)) {
                setFocused(false);
              }
            }}
            placeholder="Search technology news"
            autoComplete="off"
          />
          <button type="submit" aria-label="Submit search">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.3" />
              <path d="m15.5 15.5 4 4" />
            </svg>
          </button>
          {focused && suggestions.length > 0 && (
            <div className="search-suggestions">
              <p>Demo suggestions</p>
              {suggestions.map((story) => (
                <Link
                  key={story.id}
                  href={`/story/${story.slug}`}
                  onMouseDown={(event) => event.preventDefault()}
                >
                  {story.title}
                </Link>
              ))}
            </div>
          )}
        </form>

        <div className="header-actions">
          <button
            className="icon-button theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle light and dark theme"
            title="Toggle theme"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.2 15.1A8.3 8.3 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z" />
            </svg>
          </button>
          <Link className="subscribe-link" href="/about#newsletter">Subscribe</Link>
          <button
            className="icon-button menu-toggle"
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-controls="category-navigation"
            aria-label={menuOpen ? "Close topic navigation" : "Open topic navigation"}
          >
            <span aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
          </button>
        </div>
      </div>
      <nav
        className={`category-nav page-width${menuOpen ? " category-nav--open" : ""}`}
        id="category-navigation"
        aria-label="Topics"
      >
        <Link href="/search" onClick={() => setMenuOpen(false)}>Latest</Link>
        {categories.slice(0, 7).map((category) => (
          <Link
            key={category.slug}
            href={`/category/${category.slug}`}
            onClick={() => setMenuOpen(false)}
          >
            {category.name}
          </Link>
        ))}
        <Link href="/category/africa-tech" onClick={() => setMenuOpen(false)}>Africa Tech</Link>
        <Link href="/saved" onClick={() => setMenuOpen(false)}>Saved stories</Link>
      </nav>
    </header>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { COMMON_QUESTIONS } from "../constants/questions";

export interface SearchEntry {
  href: string;
  title: string;
  page: string;
}

type Kind = "question" | "page" | "section";

interface Item {
  href: string;
  label: string;
  hint?: string;
  kind: Kind;
}

const ICONS: Record<Kind, string> = {
  question: "M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM6.2 6.1a1.9 1.9 0 1 1 2.7 1.7c-.6.3-.9.7-.9 1.3v.2M8 11.4v.1",
  page: "M4 1.5h5L12.5 5v9.5h-9v-13ZM9 1.5V5h3.5M6 8.5h4M6 11h4",
  section: "M6 2.5 4.8 13.5M11.2 2.5 10 13.5M3 6h10.5M2.5 10H13",
};

function Icon({ path }: { path: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

/** Marks the part of the text that matches what was typed. */
function Highlight({ text, match }: { text: string; match: string }) {
  const at = match ? text.toLowerCase().indexOf(match) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + match.length)}</mark>
      {text.slice(at + match.length)}
    </>
  );
}

export function Search({ entries }: { entries: SearchEntry[] }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const needle = query.trim().toLowerCase();
  // Entries without "#" are whole pages.
  const groups: { title: string; items: Item[] }[] = needle
    ? [{
        title: "Results",
        items: entries
          .filter((e) => `${e.page} ${e.title}`.toLowerCase().includes(needle))
          .slice(0, 8)
          .map((e) => ({ href: e.href, label: e.title, hint: e.page, kind: e.href.includes("#") ? "section" : "page" })),
      }]
    : [
        { title: "Common questions", items: COMMON_QUESTIONS.map((q) => ({ href: q.href, label: q.question, kind: "question" })) },
        { title: "Pages", items: entries.filter((e) => !e.href.includes("#")).map((e) => ({ href: e.href, label: e.title, hint: e.href, kind: "page" })) },
      ];
  const items = groups.flatMap((g) => g.items);

  const close = () => {
    setOpen(false);
    setQuery("");
    setActive(0);
    inputRef.current?.blur();
  };

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (items.length) setActive((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length);
    } else if (e.key === "Enter" && items[active]) {
      e.preventDefault();
      router.push(items[active].href);
      close();
    }
  };

  return (
    <div className="search">
      <Icon path="M7 12.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11ZM11 11l3.5 3.5" />
      <input
        ref={inputRef}
        type="search"
        value={query}
        onChange={(e) => { setQuery(e.target.value); setActive(0); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        placeholder="Search documentation"
        aria-label="Search documentation"
        role="combobox"
        aria-expanded={open}
        aria-controls="search-results"
        aria-activedescendant={open && items[active] ? `search-option-${active}` : undefined}
      />
      <kbd>Ctrl K</kbd>

      {open && (
        // Keeps focus in the box while clicking, so the panel does not close first.
        <div className="results" onMouseDown={(e) => e.preventDefault()}>
          <div className="results-list" id="search-results" role="listbox" ref={listRef}>
            {items.length === 0 && <p className="results-empty">No results for “{query}”</p>}
            {groups.filter((g) => g.items.length > 0).map((group) => (
              <div key={group.title} role="group" aria-label={group.title}>
                <p className="results-title">{group.title}</p>
                {group.items.map((item) => {
                  const index = items.indexOf(item);
                  return (
                    <Link
                      key={item.href}
                      id={`search-option-${index}`}
                      href={item.href}
                      role="option"
                      aria-selected={index === active}
                      tabIndex={-1}
                      className="result"
                      onMouseMove={() => setActive(index)}
                      onClick={close}
                    >
                      <Icon path={ICONS[item.kind]} />
                      <span className="result-label"><Highlight text={item.label} match={needle} /></span>
                      {item.hint && <span className="result-hint">{item.hint}</span>}
                      <span className="result-enter" aria-hidden="true">↵</span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="results-footer" aria-hidden="true">
            <span><kbd>↑</kbd><kbd>↓</kbd> to move</span>
            <span><kbd>↵</kbd> to open</span>
            <span><kbd>esc</kbd> to close</span>
          </div>
        </div>
      )}
    </div>
  );
}

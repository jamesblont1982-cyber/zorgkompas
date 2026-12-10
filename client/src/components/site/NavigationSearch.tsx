import { Search, X } from "lucide-react";
import React from "react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { pages, publicPaths } from "../../content/site";
import { knowledgeDirectoryCategories } from "../../content/knowledge-directory";
import { woonlocaties } from "../../content/locations";

type Suggestion = {
  href: string;
  title: string;
  context: string;
  keywords: string;
};

let pendingNavigationSearchQuery = "";

export function queueNavigationSearchQuery(query: string): void {
  pendingNavigationSearchQuery = query;
}

export function consumeNavigationSearchQuery(): string {
  const query = pendingNavigationSearchQuery;
  pendingNavigationSearchQuery = "";
  return query;
}

const normalize = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const routeSuggestions: Suggestion[] = [
  ...publicPaths.map(href => {
    const page = pages[href];
    return {
      href,
      title: page.heading || page.title,
      context: page.eyebrow || "Pagina",
      keywords: [page.title, page.description, page.intro].filter(Boolean).join(" "),
    };
  }),
  ...woonlocaties.map(location => ({
    href: location.href,
    title: `${location.name} · ${location.city}`,
    context: "Woonlocatie",
    keywords: `${location.name} ${location.city} ${location.summary} ${location.description}`,
  })),
  ...knowledgeDirectoryCategories.map(category => ({
    href: `/kennisplein/${category.id}`,
    title: category.title,
    context: "Kennisplein",
    keywords: `${category.title} ${category.description}`,
  })),
].filter(
  (item, position, all) => all.findIndex(candidate => candidate.href === item.href) === position
);

const popularSuggestions = [
  "/kennisplein",
  "/zorg-en-begeleiding",
  "/locaties",
  "/aanmelden",
  "/contact",
]
  .map(href => routeSuggestions.find(item => item.href === href))
  .filter((item): item is Suggestion => Boolean(item));

export function NavigationSearch() {
  const [, navigate] = useLocation();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = "navigation-search-suggestions";

  const suggestions = useMemo(() => {
    const normalized = normalize(query);
    if (!normalized) return popularSuggestions;
    const terms = normalized.split(" ").filter(Boolean);
    return routeSuggestions
      .map(item => {
        const haystack = normalize(`${item.title} ${item.context} ${item.keywords}`);
        const score = terms.reduce((total, term) => {
          if (normalize(item.title).startsWith(term)) return total + 5;
          if (haystack.includes(term)) return total + 1;
          return total;
        }, 0);
        return { item, score };
      })
      .filter(result => result.score > 0)
      .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title, "nl"))
      .slice(0, 6)
      .map(result => result.item);
  }, [query]);

  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  useEffect(() => {
    setActiveIndex(-1);
  }, [query]);

  const openSuggestion = (href: string) => {
    setIsOpen(false);
    setQuery("");
    setActiveIndex(-1);
    navigate(href);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const selected = suggestions[activeIndex];
    if (selected) {
      openSuggestion(selected.href);
      return;
    }
    const trimmed = query.trim();
    if (trimmed) {
      setIsOpen(false);
      queueNavigationSearchQuery(trimmed);
      navigate("/zoeken");
    } else {
      navigate("/zoeken");
    }
  };

  return (
    <div className="navigation-search" ref={rootRef}>
      <form className="navigation-search__form" role="search" onSubmit={submit}>
        <label className="sr-only" htmlFor="navigation-search-input">
          Zoek op de website
        </label>
        <Search size={17} aria-hidden="true" />
        <input
          id="navigation-search-input"
          type="search"
          value={query}
          placeholder="Zoeken"
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-activedescendant={
            activeIndex >= 0 && suggestions[activeIndex]
              ? `navigation-search-option-${activeIndex}`
              : undefined
          }
          onFocus={() => setIsOpen(true)}
          onChange={event => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          onKeyDown={event => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setIsOpen(true);
              setActiveIndex(index => Math.min(index + 1, suggestions.length - 1));
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setActiveIndex(index => Math.max(index - 1, -1));
            } else if (event.key === "Escape") {
              event.preventDefault();
              setIsOpen(false);
              setActiveIndex(-1);
            }
          }}
        />
        {query && (
          <button
            className="navigation-search__clear"
            type="button"
            aria-label="Zoekopdracht wissen"
            onClick={() => setQuery("")}
          >
            <X size={15} aria-hidden="true" />
          </button>
        )}
      </form>
      {isOpen && (
        <div className="navigation-search__popover" id={listId} role="listbox" aria-label="Zoeksuggesties">
          {suggestions.length ? (
            suggestions.map((suggestion, index) => (
              <button
                type="button"
                role="option"
                id={`navigation-search-option-${index}`}
                aria-selected={index === activeIndex}
                className={`navigation-search__option${index === activeIndex ? " is-active" : ""}`}
                key={suggestion.href}
                onMouseDown={event => event.preventDefault()}
                onClick={() => openSuggestion(suggestion.href)}
              >
                <strong>{suggestion.title}</strong>
                <span>{suggestion.context}</span>
              </button>
            ))
          ) : (
            <p className="navigation-search__empty">Geen directe suggesties. Druk op Enter om uitgebreider te zoeken.</p>
          )}
        </div>
      )}
    </div>
  );
}

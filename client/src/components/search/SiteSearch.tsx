import React, { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { Link } from "wouter";
import type { Audience, SearchHit } from "../../lib/site-search";
import { popularTopics } from "../../content/findability";
import { consumeNavigationSearchQuery } from "../site/NavigationSearch";
import "./search.css";

type Engine = typeof import("../../lib/site-search");
const audiences: { value: Audience; label: string }[] = [
  { value: "all", label: "Iedereen" },
  { value: "jongeren", label: "Jongeren" },
  { value: "ouders", label: "Ouders & naasten" },
  { value: "verwijzers", label: "Verwijzers" },
];

export function excerpt(text: string, query: string): string {
  const terms = query
    .toLocaleLowerCase("nl")
    .split(/\s+/)
    .filter(word => word.length > 3);
  const lower = text.toLocaleLowerCase("nl");
  const positions = terms
    .map(term => lower.indexOf(term))
    .filter(position => position >= 0);
  let start = positions.length ? Math.max(0, Math.min(...positions) - 70) : 0;
  if (start > 0) start = Math.max(start, text.indexOf(" ", start) + 1);
  const end = Math.min(text.length, start + 320);
  return `${start ? "…" : ""}${text.slice(start, end).trim()}${end < text.length ? "…" : ""}`;
}

export function SiteSearch() {
  const [query, setQuery] = useState(() => consumeNavigationSearchQuery());
  const [audience, setAudience] = useState<Audience>("all");
  const [kind, setKind] = useState<"all" | "faq">("all");
  const [engine, setEngine] = useState<Engine | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    import("../../lib/site-search")
      .then(module => {
        if (active) setEngine(module);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);
  const results = useMemo<SearchHit[]>(
    () => (engine ? engine.search(query, audience, kind) : []),
    [engine, query, audience, kind]
  );
  // Show an FAQ answer once; identical approved occurrences keep their source in the index.
  const visible = results.filter(
    (hit, i) =>
      results.findIndex(
        other =>
          other.kind === hit.kind &&
          other.title === hit.title &&
          other.text === hit.text
      ) === i
  );
  const hasQuery = Boolean(query.trim());
  return (
    <section className="zk-search" aria-labelledby="search-title">
      <div className="zk-search-intro">
        <h2 id="search-title">Waar wil je meer over weten?</h2>
        <p id="search-privacy">
          Zoek op een onderwerp. Typ geen naam, diagnose of andere persoonlijke
          zorggegevens. De zoekfunctie werkt op dit toestel en bewaart je
          zoekterm niet.
        </p>
      </div>
      <div className="zk-search-box">
        <label htmlFor="site-search-query">Zoekwoord of algemene vraag</label>
        <div className="zk-search-input">
          <Search size={21} aria-hidden="true" />
          <input
            id="site-search-query"
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            maxLength={256}
            autoComplete="off"
            spellCheck={false}
            aria-describedby="search-privacy"
            placeholder="Bijvoorbeeld: begeleid wonen of aanmelden"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                document.getElementById("site-search-query")?.focus();
              }}
              aria-label="Zoekveld leegmaken"
            >
              <X size={19} aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="zk-search-options">
          <fieldset>
            <legend>Zoek in</legend>
            <div className="zk-search-segments">
              <button
                type="button"
                aria-pressed={kind === "all"}
                onClick={() => setKind("all")}
              >
                Alle informatie
              </button>
              <button
                type="button"
                aria-pressed={kind === "faq"}
                onClick={() => setKind("faq")}
              >
                Vind een antwoord
              </button>
            </div>
          </fieldset>
          <label htmlFor="search-audience">
            Informatie voor
            <select
              id="search-audience"
              value={audience}
              onChange={event => setAudience(event.target.value as Audience)}
            >
              {audiences.map(item => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        {kind === "faq" && (
          <p className="small-note">
            Je ziet alleen bestaande antwoorden van onze website. Dit is geen
            AI-chat en geeft geen persoonlijk zorgadvies.
          </p>
        )}
        <noscript>
          <p>
            Voor lokaal zoeken is JavaScript nodig. Gebruik de navigatie, het{" "}
            <a href="/kennisplein">kennisplein</a> of neem contact op.
          </p>
        </noscript>
      </div>
      <nav className="zk-search-topics" aria-labelledby="search-topics-title">
        <h2 id="search-topics-title">Direct naar een onderwerp</h2>
        <p>
          Deze links werken ook als zoeken nog wordt geladen of niet beschikbaar
          is.
        </p>
        <div>
          {popularTopics
            // The separate contact action below already serves this purpose.
            .filter(topic => topic.href !== "/contact")
            .map(topic => (
              <Link key={topic.href} href={topic.href}>
                {topic.label}
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            ))}
        </div>
      </nav>
      <p className="zk-search-count" role="status" aria-live="polite">
        {failed
          ? "Zoeken is op dit moment niet beschikbaar. Gebruik de onderwerpen hierboven of neem contact op."
          : !engine
            ? "De lokale zoekfunctie wordt klaargezet."
            : hasQuery
              ? `${visible.length} ${visible.length === 1 ? "resultaat" : "resultaten"}${visible.length > 20 ? "; de eerste 20 worden getoond" : ""}.`
              : "Kies een onderwerp of typ een zoekwoord."}
      </p>
      {hasQuery && engine && !visible.length && (
        <div className="zk-search-empty">
          <h3>Geen passende informatie gevonden.</h3>
          <p>
            Probeer één of twee andere woorden, kies ‘Alle informatie’ of bekijk
            de informatie voor iedereen. Over een persoonlijke situatie denken
            we liever zelf met je mee.
          </p>
        </div>
      )}
      <div className="zk-search-results">
        {visible.slice(0, 20).map(hit => (
          <article key={hit.id} className="zk-search-result">
            <span className="eyebrow">
              {hit.kind === "faq" ? "Veelgestelde vraag" : "Informatiepagina"}
            </span>
            <h3>
              <Link href={hit.href}>
                {hit.title}
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </h3>
            <p>{hit.kind === "faq" ? hit.text : excerpt(hit.text, query)}</p>
            <Link href={hit.href} className="text-link">
              {hit.kind === "faq" ? "Bekijk de bronpagina" : "Lees verder"}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </article>
        ))}
      </div>
      <aside className="zk-search-contact">
        <strong>Liever persoonlijk contact?</strong>
        <p>
          Voor een vraag over jouw situatie, actuele beschikbaarheid of een
          kennismaking kun je rechtstreeks bij ons terecht.
        </p>
        <Link href="/contact" className="text-link">
          Contact <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </aside>
    </section>
  );
}

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Brain,
  BookOpen,
  ExternalLink,
  Heart,
  HeartHandshake,
  Pill,
  Search,
  Scale,
  Shield,
  SlidersHorizontal,
  UsersRound,
  X,
} from "lucide-react";
import { Link } from "wouter";
import {
  eighteenSections,
  knowledgeArticles,
  knowledgeCheckedLabel,
  knowledgeCheckedOn,
  knowledgeLabels,
  knowledgeSections,
  knowledgeSources,
} from "../../content/knowledge";
import {
  eighteenStartRoutes,
  preparationChecklist,
} from "../../content/findability";
import {
  knowledgeDirectoryAudiences,
  knowledgeDirectoryCategories,
  knowledgeDirectoryDisclaimer,
  knowledgeDirectoryOrganizations,
  type KnowledgeDirectoryAudience,
} from "../../content/knowledge-directory";
import "./knowledge.css";

type KnowledgeHubPanelId = "jongeren" | "ouders" | "rechten" | "documenten";

const knowledgeHubGroups: readonly {
  id: KnowledgeHubPanelId;
  number: string;
  title: string;
  description: string;
  sectionIds: readonly string[];
}[] = [
  {
    id: "jongeren",
    number: "01",
    title: "Voor jongeren",
    description: "Informatie over je volgende stap, wonen en begeleiding.",
    sectionIds: ["volgende-stap", "wonen-en-begeleiding"],
  },
  {
    id: "ouders",
    number: "02",
    title: "Voor ouders en familie",
    description: "Samenwerken rondom de jongere en betrokken blijven.",
    sectionIds: ["samen-rondom-jou"],
  },
  {
    id: "rechten",
    number: "03",
    title: "Rechten, privacy, klachten en kwaliteit",
    description:
      "Lees over je rechten, privacy, klachten, kwaliteit en onafhankelijke steun.",
    sectionIds: ["rechten-en-privacy", "klachten-en-kwaliteit"],
  },
  {
    id: "documenten",
    number: "04",
    title: "Documenten van Zorgkompas Groep",
    description: "Praktische documenten om te bekijken of te downloaden.",
    sectionIds: [],
  },
];

const knowledgeDirectoryIcons = [
  UsersRound,
  Shield,
  Brain,
  HeartHandshake,
  Pill,
  Scale,
  Heart,
  BookOpen,
] as const;

export function EighteenContent() {
  return (
    <div className="zk-knowledge zk-eighteen">
      <div className="zk-eighteen-start">
        {eighteenStartRoutes.map(route => (
          <section key={route.href}>
            <h2>{route.title}</h2>
            <p>{route.text}</p>
            <a href={route.href} className="zk-knowledge-link">
              {route.label}
              <ArrowDown size={16} aria-hidden="true" />
            </a>
          </section>
        ))}
      </div>
      <nav
        className="zk-knowledge-toc"
        aria-labelledby="eighteen-contents-title"
      >
        <div>
          <span className="eyebrow">{knowledgeLabels.stepsEyebrow}</span>
          <h2 id="eighteen-contents-title">{knowledgeLabels.contents}</h2>
          <p>{knowledgeLabels.contentsIntro}</p>
        </div>
        <ol>
          {eighteenSections.map((section, index) => (
            <li key={section.id}>
              <a href={`#${section.id}`}>
                <span className="zk-knowledge-number" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {section.shortTitle}
                <ArrowDown size={15} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <section className="zk-preparation" aria-labelledby="preparation-title">
        <h2 id="preparation-title">Maak je volgende stap klein</h2>
        <p>
          Gebruik deze vier vragen in je eigen notities of in een gesprek. Je
          hoeft hier niets in te vullen.
        </p>
        <ol>
          {preparationChecklist.map(item => (
            <li key={item.title}>
              <strong>{item.title}</strong>
              <span>{item.text}</span>
            </li>
          ))}
        </ol>
      </section>
      <div className="zk-eighteen-sections">
        {eighteenSections.map((section, index) => (
          <section
            className="zk-eighteen-section"
            id={section.id}
            key={section.id}
            aria-labelledby={`${section.id}-title`}
            tabIndex={-1}
          >
            <span className="zk-knowledge-number" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <h2 id={`${section.id}-title`}>{section.title}</h2>
              {section.paragraphs.map(paragraph => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <div className="zk-knowledge-step">
                <strong>{knowledgeLabels.nextStep}</strong>
                <p>{section.nextStep}</p>
              </div>
              {section.link && (
                <Link className="zk-knowledge-link" href={section.link.href}>
                  {section.link.label}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
              {section.source && (
                <a
                  className="zk-knowledge-link zk-knowledge-source"
                  href={knowledgeSources[section.source].href}
                >
                  <span>
                    {knowledgeLabels.source}:{" "}
                    {knowledgeSources[section.source].label}
                  </span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              )}
            </div>
          </section>
        ))}
      </div>
      <aside
        className="zk-knowledge-boundary"
        aria-label="Over deze informatie"
      >
        <p>{knowledgeLabels.boundary}</p>
        <p className="zk-knowledge-date">
          {knowledgeLabels.checked}{" "}
          <time dateTime={knowledgeCheckedOn}>{knowledgeCheckedLabel}</time>.
        </p>
      </aside>
      <Link href="/kennisplein" className="zk-knowledge-link">
        {knowledgeLabels.backToHub}
        <ArrowRight size={16} aria-hidden="true" />
      </Link>
      <nav
        className="zk-eighteen-care"
        aria-label="Begeleiding bij je volgende stap"
      >
        <h2>Begeleiding bij wonen of in je eigen omgeving</h2>
        <Link href="/24-uursbegeleiding" className="zk-knowledge-link">
          Wonen met begeleiding <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <Link href="/ambulante-begeleiding" className="zk-knowledge-link">
          Ambulante begeleiding <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </nav>
    </div>
  );
}

export function KnowledgeContent({
  documents,
  categoryId,
}: {
  documents?: React.ReactNode;
  categoryId?: string;
}) {
  const [query, setQuery] = useState("");
  const [audience, setAudience] = useState<KnowledgeDirectoryAudience | "">("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(categoryId ?? null);

  const categoryById = useMemo(
    () => new Map(knowledgeDirectoryCategories.map(category => [category.id, category])),
    []
  );
  const selectedCategory = selectedCategoryId
    ? categoryById.get(selectedCategoryId)
    : undefined;

  const quickTopics = useMemo(() => {
    if (!selectedCategory) return [];
    const organizationIds = new Set(selectedCategory.organizationIds);
    const seen = new Set<string>();
    return knowledgeDirectoryOrganizations
      .filter(organization => organizationIds.has(organization.id))
      .flatMap(organization => organization.keywords)
      .filter(topic => {
        const normalized = topic.toLocaleLowerCase("nl-NL");
        if (seen.has(normalized)) return false;
        seen.add(normalized);
        return true;
      })
      .slice(0, 6);
  }, [selectedCategory]);

  const visibleOrganizations = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("nl-NL");
    const categoryIds = selectedCategory
      ? new Set(selectedCategory.organizationIds)
      : undefined;
    return knowledgeDirectoryOrganizations.filter(organization => {
      if (categoryIds && !categoryIds.has(organization.id)) return false;
      if (audience && !organization.audiences.includes(audience)) return false;
      if (!normalizedQuery) return true;
      const category = categoryById.get(organization.categoryId);
      const haystack = [
        organization.name,
        organization.description,
        organization.url,
        ...organization.audiences,
        ...organization.keywords,
        category?.title || "",
        category?.description || "",
      ].join(" ").toLocaleLowerCase("nl-NL");
      return haystack.includes(normalizedQuery);
    });
  }, [audience, categoryById, query, selectedCategory]);

  const isCategoryPage = Boolean(categoryId);
  const hasFilters = Boolean(query.trim() || audience || selectedCategoryId);
  const resetFilters = () => {
    setQuery("");
    setAudience("");
    setSelectedCategoryId(null);
  };

  return (
    <div className="zk-knowledge zk-knowledge-hub">
      <section className="zk-knowledge-directory-search" id="kennisplein-zoeken" aria-labelledby="knowledge-search-title">
        <div className="zk-knowledge-directory-search-heading">
          <div>
            <span className="eyebrow"><SlidersHorizontal size={15} aria-hidden="true" /> Vind betrouwbare informatie</span>
            <h2 id="knowledge-search-title">Waar ben je naar op zoek?</h2>
          </div>
          <p>Zoek op organisatienaam, onderwerp, doelgroep of omschrijving.</p>
        </div>
        <div className="zk-knowledge-search-row">
          <label className="zk-knowledge-search-field">
            <span className="sr-only">Zoek op naam, onderwerp of omschrijving</span>
            <Search size={19} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Zoek op onderwerp, organisatie of trefwoord (bijv. ADHD, trauma of Veilig Thuis)"
              autoComplete="off"
            />
            {query && (
              <button type="button" className="zk-knowledge-clear-search" onClick={() => setQuery("")} aria-label="Wis zoekopdracht">
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </label>
          <button type="button" className="zk-knowledge-search-button" onClick={() => document.getElementById("knowledge-results-title")?.scrollIntoView({ behavior: "smooth", block: "start" })}>
            Zoeken
          </button>
          {hasFilters && (
            <button type="button" className="zk-knowledge-reset" onClick={resetFilters}>
              Wis filters
            </button>
          )}
        </div>
        <fieldset className="zk-knowledge-audience-filters">
          <legend>Filter op doelgroep</legend>
          <button type="button" className={`zk-knowledge-audience-option${!audience ? " is-active" : ""}`} aria-pressed={!audience} onClick={() => setAudience("")}>
            <span aria-hidden="true" className="zk-knowledge-check">{!audience ? "✓" : ""}</span> Alle doelgroepen
          </button>
          {knowledgeDirectoryAudiences.map(option => (
            <button type="button" key={option} className={`zk-knowledge-audience-option${audience === option ? " is-active" : ""}`} aria-pressed={audience === option} onClick={() => setAudience(audience === option ? "" : option)}>
              <span aria-hidden="true" className="zk-knowledge-check">{audience === option ? "✓" : ""}</span> {option}
            </button>
          ))}
        </fieldset>
        {quickTopics.length > 0 && (
          <div className="zk-knowledge-quick-filters" aria-label="Snelfilters binnen dit thema">
            <span>Snelfilter op onderwerp</span>
            <div>
              {quickTopics.map(topic => {
                const isActive = query.localeCompare(topic, undefined, { sensitivity: "accent" }) === 0;
                return (
                  <button
                    type="button"
                    key={topic}
                    className={isActive ? "is-active" : ""}
                    aria-pressed={isActive}
                    onClick={() => setQuery(isActive ? "" : topic)}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {isCategoryPage && selectedCategory && (
        <Link href="/kennisplein" className="zk-knowledge-directory-back">
          <ArrowRight size={16} aria-hidden="true" /> Terug naar alle thema's
        </Link>
      )}

      {!isCategoryPage && <section id="kennisplein-categorieen" aria-labelledby="knowledge-categories-title">
        <div className="zk-knowledge-directory-section-heading">
          <div>
            <span className="eyebrow">Overzicht</span>
            <h2 id="knowledge-categories-title">Blader op thema</h2>
          </div>
          <p>Open een categorie om de organisaties en hulpbronnen te bekijken.</p>
        </div>
        <div className="zk-knowledge-directory-categories">
          {knowledgeDirectoryCategories.map((category, index) => {
            return (
              <Link
                key={category.id}
                href={`/kennisplein/${category.id}`}
                className="zk-knowledge-directory-category"
              >
                {(() => {
                  const Icon = knowledgeDirectoryIcons[index];
                  return <span className="zk-knowledge-directory-icon" aria-hidden="true"><Icon size={23} strokeWidth={1.8} /></span>;
                })()}
                <span>
                  <strong>{category.title}</strong>
                  <small>{category.description.split(". ")[0]}.</small>
                </span>
                <ArrowRight size={19} aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>}

      {(isCategoryPage || hasFilters) && <section className="zk-knowledge-directory-results" aria-labelledby="knowledge-results-title" aria-live="polite">
        <div className="zk-knowledge-directory-results-heading">
          <div>
            <span className="eyebrow">Resultaten</span>
            <h2 id="knowledge-results-title">
              {selectedCategory ? selectedCategory.title : "Externe kennis en hulporganisaties"}
            </h2>
          </div>
          <p>{visibleOrganizations.length} {visibleOrganizations.length === 1 ? "organisatie" : "organisaties"} gevonden</p>
        </div>
        {selectedCategory && (
          <div className="zk-knowledge-selected-category">
            <p>{selectedCategory.description}</p>
            <button type="button" className="zk-knowledge-link" onClick={() => setSelectedCategoryId(null)}>
              <ArrowRight size={16} aria-hidden="true" /> Terug naar alle organisaties
            </button>
          </div>
        )}
        {visibleOrganizations.length > 0 ? (
          <div className="zk-knowledge-organization-grid">
            {visibleOrganizations.map(organization => (
              <article className="zk-knowledge-organization-card" key={organization.id}>
                <div className="zk-knowledge-organization-card-top">
                  <span className="zk-knowledge-organization-category">{categoryById.get(organization.categoryId)?.title}</span>
                  <ExternalLink size={18} aria-hidden="true" />
                </div>
                <h3>{organization.name}</h3>
                <p>{organization.description}</p>
                <div className="zk-knowledge-audience-tags" aria-label="Doelgroepen">
                  {organization.audiences.map(item => <span key={item}>{item}</span>)}
                </div>
                <a className="zk-knowledge-organization-link" href={organization.url} target="_blank" rel="noopener noreferrer">
                  Bezoek website <ExternalLink size={16} aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
        ) : (
          <div className="zk-knowledge-no-results">
            <h3>Geen organisaties gevonden</h3>
            <p>Probeer een andere zoekterm of kies een andere doelgroep.</p>
            <button type="button" className="zk-knowledge-reset" onClick={resetFilters}>Wis zoekopdracht en filters</button>
          </div>
        )}
      </section>}

      <aside className="zk-knowledge-directory-disclaimer" aria-label="Belangrijke informatie">
        <p>{knowledgeDirectoryDisclaimer}</p>
      </aside>

      {documents && (
        <section className="zk-knowledge-downloads" id="downloads" aria-labelledby="knowledge-downloads-title">
          <div className="zk-knowledge-downloads-heading">
            <span className="eyebrow">Zorgkompas Groep</span>
            <h2 id="knowledge-downloads-title">Documenten van Zorgkompas Groep</h2>
            <p>Bekijk bestaande informatie en documenten van Zorgkompas Groep.</p>
          </div>
          {documents}
        </section>
      )}
    </div>
  );
}

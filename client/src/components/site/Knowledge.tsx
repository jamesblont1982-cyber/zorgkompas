import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Brain,
  BookOpen,
  Download,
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
  knowledgeArticleByPath,
  knowledgeArticleDetails,
} from "../../content/knowledge-articles";
import {
  eighteenStartRoutes,
} from "../../content/findability";
import {
  knowledgeDirectoryAudiences,
  knowledgeDirectoryCategories,
  knowledgeDirectoryDisclaimer,
  knowledgeDirectoryOrganizations,
  type KnowledgeDirectoryAudience,
} from "../../content/knowledge-directory";
import "./knowledge.css";
import { MobileDisclosure } from "./MobileDisclosure";
import { ResponsiveRail } from "./ResponsiveRail";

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

const lifeAreas = [
  {
    id: "toekomstplan",
    title: "Begeleiding & toekomstplan",
    question: "Welke steun blijft nodig en wie houdt het overzicht?",
    sectionIds: ["toekomstplan"],
  },
  {
    id: "wonen-en-dagritme",
    title: "Wonen & dagritme",
    question: "Welke plek en welk ritme passen bij jou?",
    sectionIds: ["wonen-en-dagritme"],
  },
  {
    id: "school-en-werk",
    title: "School, werk & daginvulling",
    question: "Wat wil je de komende maanden leren, doen of opbouwen?",
    sectionIds: ["school-en-werk"],
  },
  {
    id: "geld-en-post",
    title: "Geld & administratie",
    question: "Hoe houd je overzicht over geld, post en vaste uitgaven?",
    sectionIds: ["geld-en-post"],
  },
  {
    id: "gezondheid-en-digitaal",
    title: "Gezondheid, zorgverzekering & DigiD",
    question: "Wat moet je regelen en waar vind je officiële uitleg?",
    sectionIds: ["zorgverzekering", "digid"],
  },
  {
    id: "belangrijke-mensen",
    title: "Belangrijke mensen, stem & privacy",
    question: "Wie denkt mee en welke informatie mag met wie worden gedeeld?",
    sectionIds: ["eigen-keuzes", "ouders-en-naasten"],
  },
] as const;

const continuationRoutes = [
  ["De gemeente", "Vraag welke mogelijkheden er zijn en welke route bij jou past."],
  ["De Wmo", "Ondersteuning vanuit de Wet maatschappelijke ondersteuning."],
  ["Je zorgverzekering", "Zorg die vanuit de Zorgverzekeringswet vergoed kan worden."],
  ["De Wlz", "Voor langdurige zorg bij een blijvende zorgbehoefte."],
  ["Verlengde jeugdhulp", "Alleen onder voorwaarden mogelijk tot maximaal 23 jaar."],
] as const;

const conversationQuestions = [
  "Welke ondersteuning blijft na mijn 18e nodig?",
  "Wie helpt het vervolg voor te bereiden?",
  "Is er een aanvraag of beoordeling nodig?",
  "Welke informatie moet ik aanleveren?",
  "Wanneer kijken we opnieuw naar de voortgang?",
  "Waar kan ik onafhankelijke cliëntondersteuning krijgen?",
];

const nextActions = [
  "Kies iemand die met je meedenkt.",
  "Schrijf op wat jij belangrijk vindt.",
  "Noteer één vraag over wonen of begeleiding.",
  "Controleer wat je al hebt geregeld.",
  "Plan een vervolggesprek.",
];

export function EighteenContent() {
  const [checkedAreas, setCheckedAreas] = useState<Set<string>>(() => new Set());
  const [budget, setBudget] = useState({ income: "", fixed: "", other: "" });
  const sectionById = useMemo(
    () => new Map(eighteenSections.map(section => [section.id, section])),
    []
  );

  const checkedAreaCount = checkedAreas.size;
  const progressPercentage = Math.round((checkedAreaCount / lifeAreas.length) * 100);
  const amount = (value: string) => Math.max(0, Number.parseFloat(value.replace(",", ".")) || 0);
  const monthlyRemainder = amount(budget.income) - amount(budget.fixed) - amount(budget.other);
  const formatEuro = (value: number) => `EUR ${value.toLocaleString("nl-NL", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  const toggleArea = (areaId: string) => {
    setCheckedAreas(previous => {
      const next = new Set(previous);
      if (next.has(areaId)) next.delete(areaId);
      else next.add(areaId);
      return next;
    });
  };

  const renderSection = (sectionId: string) => {
    const section = sectionById.get(sectionId);
    if (!section) return null;
    const isContinuation = section.id === "ondersteuning-na-18";
    return (
      <section
        className={`zk-eighteen-section${isContinuation ? " zk-eighteen-continuation" : ""}`}
        id={section.id}
        key={section.id}
        aria-labelledby={`${section.id}-title`}
        tabIndex={-1}
      >
        <h3 id={`${section.id}-title`} className="sr-only">{section.title}</h3>
        {isContinuation ? (
          <div className="zk-eighteen-section-heading">
            <h2>{section.title}</h2>
            {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </div>
        ) : (
          <MobileDisclosure anchorId={section.id} title={section.title} eyebrow={section.shortTitle} className="zk-eighteen-section-disclosure">
            <div className="zk-eighteen-section-heading">
              {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </MobileDisclosure>
        )}
          {isContinuation && (
            <ResponsiveRail className="zk-eighteen-route-grid" label="Mogelijke routes na 18 jaar">
              {continuationRoutes.map(([title, text]) => (
                <div className="zk-eighteen-route" key={title}>
                  <strong>{title}</strong>
                  <span>{text}</span>
                </div>
              ))}
            </ResponsiveRail>
          )}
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
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>
                {knowledgeLabels.source}: {knowledgeSources[section.source].label}
              </span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          )}
      </section>
    );
  };

  return (
    <div className="zk-knowledge zk-eighteen">
      <section className="zk-eighteen-welcome" aria-labelledby="eighteen-welcome-title">
        <div>
          <span className="eyebrow">Stap voor stap naar 18+</span>
          <h2 id="eighteen-welcome-title">Begin met overzicht, niet met alles tegelijk</h2>
          <p>
            Een toekomstplan helpt om samen te kiezen wat nu belangrijk is. Gebruik deze pagina als voorbereiding op een gesprek.
          </p>
        </div>
        <a
          className="zk-eighteen-checklist"
          href="/downloads/gespreksagenda-18-jaar-en-dan.pdf"
          download
        >
          <Download size={20} aria-hidden="true" />
          <span>
            <strong>Download de gespreksagenda</strong>
            <small>Printbare checklist van 1 A4 voor de zes leefgebieden</small>
          </span>
          <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </section>

      <section className="zk-eighteen-start" aria-label="Kies waar je begint">
        {eighteenStartRoutes.map(route => (
          <div key={route.href}>
            <span className="zk-eighteen-start-index">0{route.href.includes("ondersteuning") ? "2" : "1"}</span>
            <h2>{route.title}</h2>
            <p>{route.text}</p>
            <a href={route.href} className="zk-knowledge-link">
              {route.label}
              <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
        ))}
      </section>

      <nav className="zk-eighteen-guide" aria-labelledby="eighteen-guide-title">
        <div className="zk-eighteen-guide-intro">
          <span className="eyebrow">{knowledgeLabels.stepsEyebrow}</span>
          <h2 id="eighteen-guide-title">Zes leefgebieden om samen te bespreken</h2>
          <p>{knowledgeLabels.contentsIntro}</p>
        </div>
        <div className="zk-eighteen-life-area-grid">
          {lifeAreas.map((area, index) => (
            <div className="zk-eighteen-life-area" key={area.id}>
              <span className="zk-eighteen-life-area-number">{String(index + 1).padStart(2, "0")}</span>
              <a className="zk-eighteen-life-area-main" href={`#${area.sectionIds[0]}`}>
                <strong>{area.title}</strong>
                <small>{area.question}</small>
              </a>
              {area.sectionIds.length > 1 && (
                <span className="zk-eighteen-life-area-subtopics">
                  {area.sectionIds.map(sectionId => {
                    const section = sectionById.get(sectionId);
                    return section ? <a href={`#${section.id}`} key={section.id}>{section.shortTitle}</a> : null;
                  })}
                </span>
              )}
              <ArrowDown size={16} aria-hidden="true" />
            </div>
          ))}
        </div>
        <div className="zk-eighteen-extra-links" aria-label="Ook belangrijk">
          <span>Ook belangrijk:</span>
          {(["ondersteuning-na-18", "eigen-keuzes", "ouders-en-naasten"] as const).map(sectionId => {
            const section = sectionById.get(sectionId);
            return section ? (
              <a href={`#${section.id}`} key={section.id}>{section.shortTitle}</a>
            ) : null;
          })}
        </div>
      </nav>

      <section className="zk-eighteen-tools" aria-labelledby="eighteen-tools-title">
        <div className="zk-eighteen-tools-heading">
          <span className="eyebrow">Interactief voorbereiden</span>
          <h2 id="eighteen-tools-title">Maak het gesprek concreet</h2>
          <p>Vink aan welke leefgebieden je al hebt bekeken en gebruik de maandplanner alleen als eerste schatting.</p>
        </div>
        <div className="zk-eighteen-tool-grid">
          <section className="zk-eighteen-tool-card" aria-labelledby="eighteen-progress-title">
            <div className="zk-eighteen-tool-card-heading">
              <div>
                <span className="zk-eighteen-tool-kicker">1 · Gesprekscheck</span>
                <h3 id="eighteen-progress-title">Wat wil je meenemen?</h3>
              </div>
              <strong>{checkedAreaCount}/6</strong>
            </div>
            <div
              className="zk-eighteen-progress"
              role="progressbar"
              aria-label="Voortgang van de gesprekscheck"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPercentage}
            >
              <span style={{ width: `${progressPercentage}%` }} />
            </div>
            <div className="zk-eighteen-area-checks" role="group" aria-label="Leefgebieden afvinken">
              {lifeAreas.map(area => (
                <button
                  type="button"
                  className={checkedAreas.has(area.id) ? "is-checked" : ""}
                  aria-pressed={checkedAreas.has(area.id)}
                  key={area.id}
                  onClick={() => toggleArea(area.id)}
                >
                  <span aria-hidden="true">{checkedAreas.has(area.id) ? "✓" : ""}</span>
                  {area.title}
                </button>
              ))}
            </div>
            <button type="button" className="zk-eighteen-tool-reset" onClick={() => setCheckedAreas(new Set())} disabled={checkedAreaCount === 0}>
              Wis afvinklijst
            </button>
          </section>

          <form className="zk-eighteen-tool-card" aria-labelledby="eighteen-budget-title" onSubmit={event => event.preventDefault()}>
            <div className="zk-eighteen-tool-card-heading">
              <div>
                <span className="zk-eighteen-tool-kicker">2 · Rekenhulp</span>
                <h3 id="eighteen-budget-title">Maandplanner in het kort</h3>
              </div>
            </div>
            <p className="zk-eighteen-tool-intro">Schat wat er na je vaste en andere maanduitgaven overblijft. Dit is geen berekening van recht op zorg, toeslagen of uitkering.</p>
            <div className="zk-eighteen-budget-fields">
              <label>
                <span>Wat komt er per maand binnen?</span>
                <span className="zk-eighteen-number-input"><span aria-hidden="true">EUR</span><input type="number" min="0" step="0.01" inputMode="decimal" value={budget.income} onChange={event => setBudget({ ...budget, income: event.target.value })} placeholder="0,00" /></span>
              </label>
              <label>
                <span>Vaste uitgaven per maand</span>
                <span className="zk-eighteen-number-input"><span aria-hidden="true">EUR</span><input type="number" min="0" step="0.01" inputMode="decimal" value={budget.fixed} onChange={event => setBudget({ ...budget, fixed: event.target.value })} placeholder="0,00" /></span>
              </label>
              <label>
                <span>Andere uitgaven per maand</span>
                <span className="zk-eighteen-number-input"><span aria-hidden="true">EUR</span><input type="number" min="0" step="0.01" inputMode="decimal" value={budget.other} onChange={event => setBudget({ ...budget, other: event.target.value })} placeholder="0,00" /></span>
              </label>
            </div>
            <output className={`zk-eighteen-budget-result${monthlyRemainder < 0 ? " is-negative" : ""}`} aria-live="polite">
              <span>Geschatte ruimte na deze uitgaven</span>
              <strong>{formatEuro(monthlyRemainder)}</strong>
            </output>
            <p className="zk-eighteen-tool-note">Deze bedragen blijven in je browser en worden niet opgeslagen of verstuurd. Deel geen BSN, wachtwoord of medische informatie.</p>
            <button type="button" className="zk-eighteen-tool-reset" onClick={() => setBudget({ income: "", fixed: "", other: "" })} disabled={!budget.income && !budget.fixed && !budget.other}>
              Wis bedragen
            </button>
          </form>
        </div>
      </section>

      <div className="zk-eighteen-sections">
        {lifeAreas.map(area => (
          <section className="zk-eighteen-area" key={area.id} aria-labelledby={`${area.id}-heading-title`}>
            <header className="zk-eighteen-area-header">
              <span className="zk-eighteen-area-rule" aria-hidden="true" />
              <div>
                <span className="zk-eighteen-area-kicker">Leefgebied</span>
                <h2 id={`${area.id}-heading-title`}>{area.title}</h2>
                <p>{area.question}</p>
              </div>
            </header>
            <div className="zk-eighteen-area-content">
              {area.sectionIds.map(sectionId => renderSection(sectionId))}
            </div>
          </section>
        ))}
        {renderSection("ondersteuning-na-18")}
      </div>

      <section className="zk-eighteen-conversation" id="vervolg" aria-labelledby="vervolg-title" tabIndex={-1}>
        <div>
          <span className="eyebrow">Het gesprek</span>
          <h2 id="vervolg-title">Wie regelt het vervolg?</h2>
          <p>Neem deze vragen mee naar een gesprek met je begeleider, gemeente of verwijzer.</p>
        </div>
        <ol>
          {conversationQuestions.map(question => <li key={question}>{question}</li>)}
        </ol>
        <p className="zk-eighteen-callout"><strong>Kernvraag:</strong> wie regelt het vervolg, wat moet ik doen en wanneer spreken we elkaar opnieuw?</p>
      </section>

      <section className="zk-eighteen-next" aria-labelledby="eighteen-next-title">
        <div className="zk-eighteen-next-copy">
          <span className="eyebrow">Jouw volgende stap</span>
          <h2 id="eighteen-next-title">Kies één kleine volgende stap</h2>
          <p>Niet alles vandaag. Wel één stap die haalbaar is.</p>
        </div>
        <ol>
          {nextActions.map(action => <li key={action}>{action}</li>)}
        </ol>
        <div className="zk-eighteen-safe-contact">
          <strong>Veilig contact opnemen</strong>
          <p>Stel gerust een algemene vraag over wonen, begeleiding of de periode rond je 18e. Stuur geen BSN, dossier, wachtwoord of medische informatie via gewone e-mail of WhatsApp. Een eerste contact is geen toezegging over zorg, een plek, financiering of een startdatum.</p>
          <Link href="/contact" className="zk-knowledge-link">Neem contact op <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>

      <aside className="zk-knowledge-boundary" aria-label="Over deze informatie">
        <p>{knowledgeLabels.boundary}</p>
        <p className="zk-knowledge-date">
          {knowledgeLabels.checked} <time dateTime={knowledgeCheckedOn}>{knowledgeCheckedLabel}</time>.
        </p>
      </aside>

      <section className="zk-eighteen-sources" aria-labelledby="eighteen-sources-title">
        <div>
          <span className="eyebrow">Officiële uitleg</span>
          <h2 id="eighteen-sources-title">Lees verder bij de overheid</h2>
        </div>
        <div className="zk-eighteen-source-list">
          {Object.values(knowledgeSources).map(source => (
            <a href={source.href} target="_blank" rel="noopener noreferrer" key={source.href}>
              {source.label}
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>

      <Link href="/kennisplein" className="zk-knowledge-link">
        {knowledgeLabels.backToHub}
        <ArrowRight size={16} aria-hidden="true" />
      </Link>
      <nav className="zk-eighteen-care" aria-label="Begeleiding bij je volgende stap">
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

export function KnowledgeArticleContent({ path }: { path: string }) {
  const article = knowledgeArticleByPath.get(path);
  if (!article) return null;
  const related = article.relatedIds
    .map(id => knowledgeArticles.find(item => item.id === id))
    .filter((item): item is (typeof knowledgeArticles)[number] => Boolean(item));

  return (
    <article className="zk-knowledge zk-knowledge-article">
      <Link className="zk-knowledge-directory-back" href="/kennisplein">
        <ArrowRight size={16} aria-hidden="true" /> Terug naar het Kennisplein
      </Link>
      <nav className="zk-knowledge-toc" aria-label="Op deze pagina">
        <div><span className="eyebrow">Op deze pagina</span><p>Ga direct naar een onderwerp.</p></div>
        <ol>{article.sections.map(section => <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>)}</ol>
      </nav>
      <div className="zk-knowledge-article-sections">
        {article.sections.map(section => (
          <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`}>
            <h2 id={`${section.id}-title`}>{section.title}</h2>
            {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            {section.bullets && <ul>{section.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul>}
          </section>
        ))}
      </div>
      <section className="zk-knowledge-article-contact" aria-labelledby="knowledge-contact-title">
        <span className="eyebrow">Een vraag over jouw situatie?</span>
        <h2 id="knowledge-contact-title">Bespreek je volgende stap</h2>
        <p>Zorgkompas begeleidt jongeren van 12 tot 23 jaar bij wonen in Babberich en Arnhem en bij ambulante begeleiding thuis of in de wijk. We denken mee over persoonlijke doelen. Neem contact op voor een eerste algemene vraag; een plek, zorg, financiering of beschikbaarheid kunnen we niet vooraf garanderen.</p>
        <Link className="button button-teal" href="/contact">Neem contact op <ArrowRight size={17} aria-hidden="true" /></Link>
      </section>
      <section className="zk-knowledge-article-faq" aria-labelledby="knowledge-faq-title">
        <h2 id="knowledge-faq-title">Veelgestelde vragen</h2>
        {article.faq.map(item => <details key={item.question}><summary>{item.question}<span aria-hidden="true">+</span></summary><p>{item.answer}</p></details>)}
      </section>
      <section className="zk-knowledge-article-sources" aria-labelledby="knowledge-sources-title">
        <h2 id="knowledge-sources-title">Bronnen</h2>
        <ul>{article.sources.map(source => <li key={source.href}><a href={source.href} target="_blank" rel="noopener noreferrer">{source.label} <ArrowUpRight size={14} aria-hidden="true" /></a></li>)}</ul>
      </section>
      {related.length > 0 && <section className="zk-knowledge-related" aria-labelledby="knowledge-related-title"><h2 id="knowledge-related-title">Gerelateerde artikelen</h2><div>{related.map(item => <Link key={item.href} href={item.href}>{item.title} <ArrowRight size={15} aria-hidden="true" /></Link>)}</div></section>}
    </article>
  );
}

export function KnowledgeContent({
  categoryId,
}: {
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

  const visibleArticles = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("nl-NL");
    if (!normalizedQuery) return knowledgeArticleDetails;
    return knowledgeArticleDetails.filter(article =>
      [article.title, article.description, article.category, ...article.keywords]
        .join(" ")
        .toLocaleLowerCase("nl-NL")
        .includes(normalizedQuery)
    );
  }, [query]);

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

      {!isCategoryPage && (
        <section className="zk-knowledge-articles" aria-labelledby="knowledge-articles-title">
          <div className="zk-knowledge-directory-section-heading">
            <div>
              <span className="eyebrow">Nieuw op het Kennisplein</span>
              <h2 id="knowledge-articles-title">Alles over jeugdzorg en begeleiding</h2>
            </div>
            <p>Praktische informatie, duidelijke uitleg en antwoorden op vragen over jeugdhulp, begeleid wonen en ondersteuning voor jongeren van 12 tot 23 jaar.</p>
          </div>
          <div className="zk-knowledge-article-grid">
            {visibleArticles.map(article => (
              <Link className="zk-knowledge-article-card" key={article.id} href={article.href}>
                <img src={article.image} alt={article.imageAlt} loading="lazy" />
                <div className="zk-knowledge-article-card-body">
                  <span className="zk-knowledge-organization-category">{article.category}</span>
                  <h3>{article.title}</h3>
                  <p>{article.description}</p>
                  <span className="zk-knowledge-card-read-more">Lees meer</span>
                </div>
                <ArrowRight className="zk-knowledge-card-arrow" size={19} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      )}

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
    </div>
  );
}

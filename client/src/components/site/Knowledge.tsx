import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Search,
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
    description: "Duidelijkheid over afspraken, inspraak en samenwerking.",
    sectionIds: [],
  },
  {
    id: "documenten",
    number: "04",
    title: "Documenten van Zorgkompas Groep",
    description: "Praktische documenten om te bekijken of te downloaden.",
    sectionIds: [],
  },
];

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
}: {
  documents?: React.ReactNode;
}) {
  const [openPanel, setOpenPanel] = useState<KnowledgeHubPanelId | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (openPanel) {
      panelRef.current?.focus();
    }
  }, [openPanel]);

  return (
    <div className="zk-knowledge zk-knowledge-hub">
      <div className="zk-knowledge-start">
        <p>{knowledgeLabels.hubIntro}</p>
        <nav aria-label="Snel naar kennis en documenten">
          <Link href="/zoeken" className="zk-knowledge-link">
            <Search size={17} aria-hidden="true" />
            {knowledgeLabels.search}
          </Link>
          <a
            href="#downloads"
            className="zk-knowledge-link"
            onClick={() => setOpenPanel("documenten")}
          >
            <ArrowDown size={17} aria-hidden="true" />
            {knowledgeLabels.downloads}
          </a>
        </nav>
      </div>
      <div className="zk-knowledge-category-chooser" aria-label="Kies een onderwerp">
        {knowledgeHubGroups.map(group => {
          const isOpen = openPanel === group.id;
          const panelId =
            group.id === "documenten" ? "downloads" : `knowledge-panel-${group.id}`;
          return (
            <button
              className={`zk-knowledge-category-toggle${isOpen ? " is-open" : ""}`}
              key={group.id}
              type="button"
              aria-controls={panelId}
              aria-expanded={isOpen}
              onClick={() => setOpenPanel(isOpen ? null : group.id)}
            >
              <span className="zk-knowledge-number" aria-hidden="true">
                {group.number}
              </span>
              <span>
                <h2>{group.title}</h2>
                <p>{group.description}</p>
              </span>
              <ArrowDown size={20} aria-hidden="true" />
            </button>
          );
        })}
      </div>

      {knowledgeHubGroups.map(group => {
        const isOpen = openPanel === group.id;
        const panelId =
          group.id === "documenten" ? "downloads" : `knowledge-panel-${group.id}`;
        const selectedSections = knowledgeSections.filter(section =>
          group.sectionIds.includes(section.id)
        );

        return (
          <section
            className="zk-knowledge-panel"
            id={panelId}
            key={group.id}
            aria-labelledby={`${panelId}-title`}
            hidden={!isOpen}
            ref={isOpen ? panelRef : undefined}
            tabIndex={-1}
          >
            {group.id === "documenten" ? (
              <div className="zk-knowledge-downloads-heading">
                <h2 id={`${panelId}-title`}>{group.title}</h2>
                <p>{knowledgeLabels.downloadIntro}</p>
                {documents ?? (
                  <div className="zk-knowledge-documents-fallback">
                    <p>{knowledgeLabels.documentsFallback}</p>
                    <Link href="/contact" className="zk-knowledge-link">
                      {knowledgeLabels.documentsContact}
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="zk-knowledge-panel-heading">
                  <h2 id={`${panelId}-title`}>{group.title}</h2>
                  <p>{group.description}</p>
                </div>
                {selectedSections.length > 0 ? (
                  selectedSections.map(section => (
                    <section
                      className="zk-knowledge-category"
                      key={section.id}
                      aria-labelledby={`knowledge-${section.id}`}
                    >
                      <div className="zk-knowledge-category-heading">
                        <BookOpen size={22} aria-hidden="true" />
                        <div>
                          <h3 id={`knowledge-${section.id}`}>{section.title}</h3>
                          <p>{section.description}</p>
                        </div>
                      </div>
                      <ul>
                        {section.articleIds.map(id => {
                          const article = knowledgeArticles.find(item => item.id === id)!;
                          return (
                            <li key={article.id}>
                              <Link href={article.href} className="zk-knowledge-article">
                                <div>
                                  <h4>{article.title}</h4>
                                  <p>{article.description}</p>
                                </div>
                                <ArrowUpRight size={20} aria-hidden="true" />
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  ))
                ) : (
                  <div className="zk-knowledge-panel-empty">
                    <p>
                      Deze informatie wordt stap voor stap aangevuld met duidelijke
                      uitleg en betrouwbare verwijzingen.
                    </p>
                  </div>
                )}
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}

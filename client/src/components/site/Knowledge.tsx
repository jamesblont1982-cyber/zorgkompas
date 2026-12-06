import React from "react";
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
  return (
    <div className="zk-knowledge zk-knowledge-hub">
      <div className="zk-knowledge-start">
        <p>{knowledgeLabels.hubIntro}</p>
        <nav aria-label="Snel naar kennis en documenten">
          <Link href="/zoeken" className="zk-knowledge-link">
            <Search size={17} aria-hidden="true" />
            {knowledgeLabels.search}
          </Link>
          <a href="#downloads" className="zk-knowledge-link">
            <ArrowDown size={17} aria-hidden="true" />
            {knowledgeLabels.downloads}
          </a>
        </nav>
      </div>
      <div className="zk-knowledge-categories">
        {knowledgeSections.map(section => (
          <section
            className="zk-knowledge-category"
            key={section.id}
            aria-labelledby={`knowledge-${section.id}`}
          >
            <div className="zk-knowledge-category-heading">
              <BookOpen size={22} aria-hidden="true" />
              <div>
                <h2 id={`knowledge-${section.id}`}>{section.title}</h2>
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
                        <h3>{article.title}</h3>
                        <p>{article.description}</p>
                      </div>
                      <ArrowUpRight size={20} aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <section
        className="zk-knowledge-downloads"
        id="downloads"
        aria-labelledby="knowledge-downloads-title"
        tabIndex={-1}
      >
        <div className="zk-knowledge-downloads-heading">
          <h2 id="knowledge-downloads-title">{knowledgeLabels.downloads}</h2>
          <p>{knowledgeLabels.downloadIntro}</p>
        </div>
        {documents ?? (
          <div className="zk-knowledge-documents-fallback">
            <p>{knowledgeLabels.documentsFallback}</p>
            <Link href="/contact" className="zk-knowledge-link">
              {knowledgeLabels.documentsContact}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

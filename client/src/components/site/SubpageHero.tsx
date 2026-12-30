import React from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "wouter";
import type { Page } from "../../content/site";
import { heroImages } from "../../content/hero-images";
import { heroCopy } from "../../content/hero-copy";
import { knowledgeArticleByPath } from "../../content/knowledge-articles";
import "./SubpageHero.css";

type Props = {
  page: Page;
  path: string;
  locationBreadcrumb?: boolean;
  actions?: React.ReactNode;
  kicker?: string;
  showContinuation?: boolean;
};

function HeroTitle({ id, title, plain = false }: { id: string; title: string; plain?: boolean }) {
  const words = title.split(" ");
  const zorgkompasIndex = words.findIndex(
    word => word.replace(/[.,!?]/g, "").toLowerCase() === "zorgkompas"
  );
  const lineIndex = zorgkompasIndex >= 0 ? zorgkompasIndex : 0;
  return (
    <h1 id={id}>
      {plain ? <span className="headline-first-word">{title}</span> : (
        <>
          {words.map((word, index) => {
            const isFirstWord = index === 0;
            const isLineWord = index === lineIndex;
            return (
              <React.Fragment key={`${word}-${index}`}>
                {index > 0 ? " " : ""}
                <span className={isFirstWord ? "headline-first-word" : isLineWord ? "headline-marker-word" : undefined}>
                  {isFirstWord || isLineWord ? (
                    <span className={`headline-initial${isLineWord ? " headline-marker-initial" : ""}`}>
                      {word.charAt(0)}
                    </span>
                  ) : null}
                  {isFirstWord || isLineWord ? word.slice(1) : word}
                </span>
              </React.Fragment>
            );
          })}
        </>
      )}
    </h1>
  );
}

export function SubpageHero({
  page,
  path,
  locationBreadcrumb = false,
  actions,
  kicker = "VOORLICHTING · ZORGKOMPAS GROEP",
  showContinuation = true,
}: Props) {
  const reference = path === "/18-jaar-en-dan";
  const knowledgeArticle = knowledgeArticleByPath.get(path);
  const image = heroImages[path] || (knowledgeArticle ? {
    src: knowledgeArticle.image,
    width: 1672,
    height: 941,
    alt: knowledgeArticle.imageAlt,
  } : heroImages["/over-ons"]);
  const copy = heroCopy[path] || (knowledgeArticle ? {
    title: knowledgeArticle.h1,
    subtitle: knowledgeArticle.intro,
  } : heroCopy["/over-ons"]);
  const blockHero = ["/over-ons", "/ons-team", "/kennisplein", "/werken-bij", "/klachten"].includes(path);
  const contactFlowHero = path === "/contact" || path === "/aanmelden";
  const knowledgeCategoryHero = path.startsWith("/kennisplein/categorie-");
  const routeTransitionHero = blockHero || contactFlowHero || knowledgeCategoryHero || Boolean(knowledgeArticle);
  const titleLength = (reference ? "18 jaar, en dan?" : copy.title).length;
  const titleSize = titleLength > 24 ? "long" : titleLength > 18 ? "medium" : "short";
  return (
    <>
      <section
        className={`sub-hero eighteen-hero${reference ? "" : " uniform-hero"}`}
        aria-labelledby={reference ? "eighteen-hero-title" : "subpage-hero-title"}
          data-hero-page={blockHero ? "blocks" : contactFlowHero ? "contact-flow" : knowledgeCategoryHero ? "knowledge-category" : knowledgeArticle ? "knowledge-article" : path === "/voor-verwijzers" ? "referrers" : path === "/voor-jongeren" ? "youth" : undefined}
        data-hero-title-length={titleSize}
        data-hero-copy-length={!reference && copy.subtitle.length > 95 ? "long" : undefined}
      >
        <div className="container">
          {reference ? (
            <>
              <img
                className="eighteen-hero-image"
                src="/images/eighteen-hero-girl.webp"
                width={1600}
                height={901}
                alt="Jonge vrouw zit in een warme woonruimte bij een raam"
                fetchPriority="high"
                decoding="async"
              />
              <div className="eighteen-hero-panel">
                <span className="eighteen-hero-kicker">{kicker}</span>
                <HeroTitle id="eighteen-hero-title" title="18 jaar, en dan?" />
                <p className="eighteen-hero-lead">Jouw toekomst. Jouw keuzes. Wij denken met je mee.</p>
                <p className="eighteen-hero-note">
                  Voor jongeren, ouders en naasten. Een voorlichtingsbijeenkomst over de stap naar 18 jaar.
                </p>
              </div>
            </>
          ) : (
            <>
              <picture key={routeTransitionHero ? path : undefined} className="uniform-hero-media" style={{
                "--hero-image-focus": image.focus || "64% 36%",
                "--hero-image-focus-mobile": image.mobileFocus || "45% 36%",
              } as React.CSSProperties}>
                {image.mobileSrc && <source media="(max-width: 640px)" srcSet={image.mobileSrc} />}
                {image.tabletSrc && <source media="(max-width: 1023px)" srcSet={image.tabletSrc} />}
                <img
                  className="eighteen-hero-image"
                  src={image.src}
                  width={image.width}
                  height={image.height}
                  alt={image.alt}
                  fetchPriority="high"
                  decoding="async"
                />
              </picture>
              <div className="eighteen-hero-panel">
                <span className="eighteen-hero-kicker">{kicker}</span>
                <HeroTitle id="subpage-hero-title" title={copy.title} plain={path === "/voor-verwijzers"} />
                <p className="eighteen-hero-lead">{copy.subtitle}</p>
              </div>
            </>
          )}
        </div>
      </section>
      {!reference && showContinuation && (
        <div className="container hero-continuation">
          <nav className="breadcrumbs" aria-label="Broodkruimelnavigatie">
            <Link href="/">Home</Link>
            <ChevronRight size={14} aria-hidden="true" />
            {locationBreadcrumb && <><Link href="/locaties">Woonlocaties</Link><ChevronRight size={14} aria-hidden="true" /></>}
            <span aria-current="page">{page.eyebrow}</span>
          </nav>
          <h2>{page.heading}</h2>
          {page.intro && <p>{page.intro}</p>}
          {actions && <div className="uniform-hero-actions">{actions}</div>}
        </div>
      )}
    </>
  );
}

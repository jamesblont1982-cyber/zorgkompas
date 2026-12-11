import React from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "wouter";
import type { Page } from "../../content/site";
import { heroImages } from "../../content/hero-images";
import { heroCopy } from "../../content/hero-copy";
import "./SubpageHero.css";

type Props = {
  page: Page;
  path: string;
  locationBreadcrumb?: boolean;
  actions?: React.ReactNode;
};

export function SubpageHero({ page, path, locationBreadcrumb = false, actions }: Props) {
  const reference = path === "/18-jaar-en-dan";
  const image = heroImages[path] || heroImages["/over-ons"];
  const copy = heroCopy[path] || heroCopy["/over-ons"];
  const titleLength = (reference ? "18 jaar, en dan?" : copy.title).length;
  const titleSize = titleLength > 24 ? "long" : titleLength > 18 ? "medium" : "short";
  return (
    <>
      <section
        className={`sub-hero eighteen-hero${reference ? "" : " uniform-hero"}`}
        aria-labelledby={reference ? "eighteen-hero-title" : "subpage-hero-title"}
        data-hero-page={path === "/voor-verwijzers" ? "referrers" : path === "/voor-jongeren" ? "youth" : undefined}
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
                <span className="eighteen-hero-kicker">VOORLICHTING · ZORGKOMPAS GROEP</span>
                <h1 id="eighteen-hero-title">18 jaar, en dan?</h1>
                <p className="eighteen-hero-lead">Jouw toekomst. Jouw keuzes. Wij denken met je mee.</p>
                <div className="eighteen-hero-rule" aria-hidden="true" />
                <p className="eighteen-hero-note">
                  Voor jongeren, ouders en naasten. Een voorlichtingsbijeenkomst over de stap naar 18 jaar.
                </p>
              </div>
            </>
          ) : (
            <>
              <picture className="uniform-hero-media" style={{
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
                <span className="eighteen-hero-kicker">VOORLICHTING · ZORGKOMPAS GROEP</span>
                <h1 id="subpage-hero-title">{copy.title}</h1>
                <p className="eighteen-hero-lead">{copy.subtitle}</p>
                <div className="eighteen-hero-rule" aria-hidden="true" />
              </div>
            </>
          )}
        </div>
      </section>
      {!reference && (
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

import React from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "wouter";
import type { Page } from "../../content/site";
import "./ParentsHero.css";

/** This photograph has people across its width: keep the text outside their faces. */
export function ParentsHero({ page }: { page: Page }) {
  return (
    <>
      <nav className="breadcrumbs" aria-label="Broodkruimelnavigatie">
        <Link href="/">Home</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span aria-current="page">{page.eyebrow}</span>
      </nav>
      <div className="parents-hero-frame">
        <div className="parents-hero-copy">
          <span className="eyebrow">{page.eyebrow}</span>
          <h1 id="parents-hero-title">{page.heading}</h1>
          <p>{page.intro}</p>
        </div>
        <picture className="parents-hero-photo">
          <source media="(max-width: 600px)" srcSet="/images/parents/ouders-naasten-20261211-mobile.webp" width={640} height={360} />
          <source media="(max-width: 1023px)" srcSet="/images/parents/ouders-naasten-20261211-tablet.webp" width={896} height={504} />
          <img
            src="/images/parents/ouders-naasten-20261211-desktop.webp"
            width={1024}
            height={576}
            alt="Een jongere en twee vrouwen in gesprek in een warme, huiselijke woonkamer"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      </div>
    </>
  );
}

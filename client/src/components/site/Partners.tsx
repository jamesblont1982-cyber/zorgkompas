import React, { useEffect, useState } from "react";
import { partners } from "../../content/partners";
import "./Partners.css";

export function PartnersSection() {
  const [isPaused, setIsPaused] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setIsReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <section className="partners-section" aria-labelledby="partners-heading" data-paused={isPaused || undefined}>
      <div className="container">
        <h2 id="partners-heading">
          <span className="partners-heading-accent">Zorgkompas</span> Groep Partners
        </h2>
        <div className="partners-controls">
          <button
            type="button"
            className="partners-toggle"
            aria-controls="zorgkompas-partners-track"
            aria-pressed={isPaused}
            disabled={isReducedMotion}
            onClick={() => setIsPaused(paused => !paused)}
          >
            {isReducedMotion ? "Automatisch schuiven uit: minder beweging ingesteld" : isPaused ? "Partners laten schuiven" : "Partners pauzeren"}
          </button>
        </div>
      </div>
      <div className="partners-marquee">
        <div className="partners-track" id="zorgkompas-partners-track">
          {[false, true].map(duplicate => (
            <ul
              key={String(duplicate)}
              className="partners-row"
              aria-hidden={duplicate || undefined}
            >
              {partners.map(partner => (
                <li
                  className={`partner-logo partner-logo-${partner.id}`}
                  key={partner.id}
                >
                  <img
                    src={partner.src}
                    width={partner.width}
                    height={partner.height}
                    alt={duplicate ? "" : partner.name}
                    loading="lazy"
                    decoding="async"
                  />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

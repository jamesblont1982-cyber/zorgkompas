import React from "react";
import { partners } from "../../content/partners";
import "./Partners.css";

export function PartnersSection() {
  return (
    <section className="partners-section" aria-labelledby="partners-heading">
      <div className="container">
        <h2 id="partners-heading">Zorgkompas Groep Partners</h2>
      </div>
      <div className="partners-marquee">
        <div className="partners-track">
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
                    loading="eager"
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

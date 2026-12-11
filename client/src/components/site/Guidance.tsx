import React from "react";
import { ArrowUpRight, Building2, HeartHandshake } from "lucide-react";
import { Link } from "wouter";
import { fitDiscussion, guidanceOptions } from "../../content/guidance";
import { ResponsiveRail } from "./ResponsiveRail";
import "./Guidance.css";

export function CareComparison() {
  return (
    <section
      className="zk-guidance"
      aria-labelledby="guidance-comparison-title"
    >
      <div className="zk-guidance-heading">
        <h2 id="guidance-comparison-title">
          Twee vormen, één vertrekpunt: jouw hulpvraag
        </h2>
        <p>
          Bekijk de verschillen. Zelfstandiger worden is een doel binnen de
          begeleiding, geen afzonderlijk zorgproduct.
        </p>
      </div>
      <ResponsiveRail className="zk-guidance-options" label="Vergelijk de twee begeleidingsvormen">
        {guidanceOptions.map((option, index) => (
          <article
            className={`zk-guidance-option zk-guidance-${option.id}`}
            key={option.id}
          >
            <div className="zk-guidance-mark">
              <span className="eyebrow">{option.label}</span>
              {index === 0 ? (
                <Building2 size={25} aria-hidden="true" />
              ) : (
                <HeartHandshake size={25} aria-hidden="true" />
              )}
            </div>
            <h3>{option.title}</h3>
            <dl>
              {option.fields.map(field => (
                <div key={field.label}>
                  <dt>{field.label}</dt>
                  <dd>{field.text}</dd>
                </div>
              ))}
            </dl>
            <Link href={option.href} className="text-link">
              {option.linkLabel}
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </article>
        ))}
      </ResponsiveRail>
      <aside className="zk-guidance-fit" aria-labelledby="guidance-fit-title">
        <div>
          <h2 id="guidance-fit-title">{fitDiscussion.title}</h2>
          <p>{fitDiscussion.text}</p>
          <p>{fitDiscussion.boundary}</p>
        </div>
        <Link href="/contact" className="button button-dark">
          Bespreek je begeleidingsvraag
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </aside>
    </section>
  );
}

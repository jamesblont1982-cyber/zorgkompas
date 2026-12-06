import React from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { site } from "../../content/site";
import {
  employmentNote,
  recruitmentContext,
  stageDescriptions,
  stageLevels,
  vacancies,
  type StageLevel,
} from "../../content/vacancies";

export function vacancyEmailHref(title: string) {
  const subject = encodeURIComponent(`Interesse in vacature: ${title}`);
  const body = encodeURIComponent(
    `Beste Zorgkompas Groep,\n\nIk heb interesse in de vacature ${title}.\n\nMijn naam:\nMijn vraag of korte motivatie:\nMijn telefoonnummer (optioneel):\n\nMet vriendelijke groet,`
  );
  return `mailto:${site.email}?subject=${subject}&body=${body}`;
}

export function stageEmailHref(level: StageLevel) {
  const subject = encodeURIComponent(
    `Interesse in ${level}-stage bij Zorgkompas`
  );
  const body = encodeURIComponent(
    `Beste Zorgkompas Groep,\n\nIk heb interesse in een ${level}-stage bij jullie.\n\nMijn naam:\nOpleiding (${level}):\nOnderwijsinstelling:\nLeerjaar:\nGewenste stageperiode:\nGewenst aantal dagen per week:\nMijn leerdoelen of korte vraag:\nMijn telefoonnummer (optioneel):\n\nMet vriendelijke groet,`
  );
  return `mailto:${site.email}?subject=${subject}&body=${body}`;
}

export function VacancyPreview() {
  return (
    <section
      className="vacancy-preview"
      aria-labelledby="vacancy-preview-title"
    >
      <div className="container vacancy-preview-inner">
        <div className="vacancy-preview-intro">
          <span className="eyebrow">Werken bij Zorgkompas</span>
          <h2 id="vacancy-preview-title">Vacatures & stages</h2>
          <p>
            Bekijk onze {vacancies.length} openstaande vacatures of bespreek een
            MBO- of HBO-stage.
          </p>
          <Link href="/werken-bij" className="text-link">
            Bekijk vacatures & stages{" "}
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <div className="vacancy-preview-list">
          <span className="vacancy-preview-label">Openstaande vacatures</span>
          {vacancies.map(vacancy => (
            <Link
              key={vacancy.id}
              href={`/werken-bij#${vacancy.id}`}
              className="vacancy-preview-link"
            >
              <span>
                <strong>{vacancy.title}</strong>
                <span className="vacancy-preview-description">
                  {vacancy.previewDescription}
                </span>
              </span>
              <ArrowUpRight size={22} aria-hidden="true" />
            </Link>
          ))}
          <Link
            href="/werken-bij#stages"
            className="vacancy-preview-link vacancy-preview-stage"
          >
            <span>
              <small>Stage lopen bij Zorgkompas</small>
              <strong>MBO- & HBO-stages</strong>
            </span>
            <ArrowUpRight size={22} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function VacancyCards() {
  return (
    <>
      <p className="recruitment-context">{recruitmentContext}</p>
      <div className="recruitment-layout">
        <section
          className="vacancies-section"
          aria-labelledby="vacancies-title"
        >
          <div className="vacancies-heading">
            <h2 id="vacancies-title">Openstaande functies</h2>
            <span>{vacancies.length} open</span>
            <a href="#stages" className="recruitment-stage-jump">
              Stages MBO & HBO <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
          <div className="vacancy-grid">
            {vacancies.map((vacancy, index) => (
              <article
                className="vacancy-card"
                key={vacancy.id}
                id={vacancy.id}
              >
                <span className="vacancy-number" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="vacancy-content">
                  <h3>{vacancy.title}</h3>
                  <p className="vacancy-summary">{vacancy.summary}</p>
                  <h4 className="vacancy-focus-label">Dit ga je doen</h4>
                  <ul className="vacancy-focus" aria-label="Jouw werkzaamheden">
                    {vacancy.focus.map(point => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  <p className="vacancy-profile">
                    <strong>Dit breng je mee</strong> {vacancy.profile}
                  </p>
                  {vacancy.requirement && (
                    <span className="vacancy-requirement">
                      {vacancy.requirement}
                    </span>
                  )}
                </div>
                <div className="vacancy-action">
                  <a
                    href={vacancyEmailHref(vacancy.title)}
                    className="button button-dark"
                    aria-label={`Maak een mailconcept voor de vacature ${vacancy.title}`}
                  >
                    Maak mailconcept{" "}
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
        <aside
          className="stage-panel"
          id="stages"
          aria-labelledby="stages-title"
        >
          <div className="stage-copy">
            <span className="stage-kicker">Stages · MBO & HBO</span>
            <h2 id="stages-title">Stage lopen?</h2>
            <p className="stage-intro">Wij zoeken MBO- en HBO-stagiaires.</p>
            <p>Stuur je opleiding, leerjaar en gewenste stageperiode.</p>
          </div>
          <div className="stage-side">
            <div className="stage-actions">
              {stageLevels.map(level => (
                <div className="stage-route" key={level}>
                  <h3>{level}-stage</h3>
                  <p>{stageDescriptions[level]}</p>
                  <a className="stage-choice" href={stageEmailHref(level)}>
                    Interesse in {level}-stage
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
            <p className="stage-note">
              Samen bekijken we of jouw opleiding en leerdoelen passen bij onze
              begeleidingsmogelijkheden. De leeractiviteiten stemmen we af met
              jou en je opleiding; een stageplaats is niet gegarandeerd.
            </p>
          </div>
        </aside>
      </div>
      <div className="recruitment-contact">
        <p>{employmentNote}</p>
        <a
          href={`mailto:${site.email}?subject=Vraag%20over%20werken%20of%20stage%20bij%20Zorgkompas`}
          className="text-link"
        >
          Stel je vraag <ArrowUpRight size={17} aria-hidden="true" />
        </a>
        <p className="small-note">
          De knoppen openen een concept in je mailapp. Je verstuurt het zelf.
          Deel geen gevoelige documenten.{" "}
          <Link href="/privacy">Privacyinformatie</Link> ·{" "}
          <Link href="/ons-team">Ons team & deskundigheid</Link> ·{" "}
          <Link href="/werkwijze">Onze werkwijze</Link>.
        </p>
      </div>
    </>
  );
}

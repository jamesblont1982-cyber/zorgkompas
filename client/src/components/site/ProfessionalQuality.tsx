import React from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { Link } from "wouter";
import { site, woonlocaties } from "../../content/site";
import {
  professionalQualitySources as sources,
  professionalsContent as professional,
  qualityContent as quality,
} from "../../content/professional-quality";
import { FactsheetLink } from "./Downloads";
import { ContactMethods } from "./Contact";
import "./ProfessionalQuality.css";

type OverviewItem = { readonly id: string; readonly label: string };

function PageOverview({
  label,
  items,
}: {
  label: string;
  items: readonly OverviewItem[];
}) {
  return (
    <nav className="zk-pq-overview" aria-label={label}>
      <span>{label}</span>
      <ul>
        {items.map(item => (
          <li key={item.id}>
            <a href={`#${item.id}`}>{item.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function TextLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const content = (
    <>
      {children}
      <ArrowUpRight size={17} aria-hidden="true" />
    </>
  );
  return href.startsWith("/") ? (
    <Link href={href} className="zk-pq-link">
      {content}
    </Link>
  ) : (
    <a
      href={href}
      className="zk-pq-link"
      target="_blank"
      rel="noopener noreferrer"
    >
      {content}
    </a>
  );
}

function SourceLink({
  source,
}: {
  source: { readonly label: string; readonly href: string };
}) {
  return <TextLink href={source.href}>{source.label}</TextLink>;
}

function MailAction({
  subject,
  body,
  children,
  describedBy,
}: {
  subject: string;
  body: string;
  children: React.ReactNode;
  describedBy: string;
}) {
  return (
    <a
      className="button button-dark zk-pq-mail"
      href={`mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}
      aria-describedby={describedBy}
    >
      {children}
      <ArrowUpRight size={17} aria-hidden="true" />
    </a>
  );
}

function ProfessionalContact() {
  const contact = professional.contact;
  return (
    <aside
      className="zk-pq-contact"
      id="professionals-contact"
      aria-labelledby="professionals-contact-heading"
    >
      <span className="zk-pq-eyebrow">{contact.eyebrow}</span>
      <h3 id="professionals-contact-heading">{contact.title}</h3>
      <p>{contact.text}</p>
      <ContactMethods compact />
      <p className="zk-pq-note" id="professionals-mail-note">
        {contact.mailNote}
      </p>
      <p className="zk-pq-note" id="professionals-contact-safety">
        <strong>{contact.safeNote}</strong> {contact.safeNext}
      </p>
      <p className="zk-pq-note">{contact.firstNote}</p>
      <p className="zk-pq-note">
        {contact.fallback} {site.email}
      </p>
      <TextLink href="/contact">{contact.contactLabel}</TextLink>
    </aside>
  );
}

/** Pagina-inhoud binnen de bestaande Subpage-container; geen eigen H1/main. */
export function ProfessionalsContent() {
  return (
    <div className="zk-pq zk-pq--professional">
      <PageOverview
        label={professional.overviewLabel}
        items={professional.overview}
      />
      <div className="zk-pq-intro-layout">
        <div className="zk-pq-introduction">
          <span className="zk-pq-eyebrow">
            {professional.introduction.eyebrow}
          </span>
          <h2>{professional.introduction.heading}</h2>
          <p>{professional.introduction.text}</p>
          <div
            className="zk-pq-path-summary"
            aria-label="Onderwerpen voor het verwijzersoverleg"
          >
            <span>Hulpvraag</span>
            <span>Passend aanbod</span>
            <span>Duidelijke afspraken</span>
          </div>
          <FactsheetLink />
        </div>
        <ProfessionalContact />
      </div>

      <section
        className="zk-pq-section"
        id="professionals-aanbod"
        aria-labelledby="professionals-aanbod-heading"
      >
        <div className="zk-pq-section-head">
          <h2 id="professionals-aanbod-heading">
            {professional.offer.heading}
          </h2>
          <p>{professional.offer.intro}</p>
        </div>
        <div className="zk-pq-grid zk-pq-grid--two zk-pq-grid--swipe-small">
          {professional.offer.items.map(item => (
            <article className="zk-pq-card zk-pq-offer" key={item.title}>
              <span className="zk-pq-eyebrow">{item.label}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <p className="zk-pq-card-next">{item.next}</p>
              <TextLink href={item.href}>{item.linkLabel}</TextLink>
            </article>
          ))}
        </div>
        <div className="zk-pq-locations zk-pq-grid--swipe-small">
          {woonlocaties.map(location => (
            <article key={location.id}>
              <h3>
                {location.name} <span>· {location.city}</span>
              </h3>
              <p>{location.summary}</p>
              <TextLink href={location.href}>Bekijk {location.name}</TextLink>
            </article>
          ))}
        </div>
        <p className="zk-pq-note">{professional.offer.locationNote}</p>
        <aside className="zk-pq-highlight">
          <h3>{professional.offer.matching.title}</h3>
          <p>{professional.offer.matching.text}</p>
          <p className="zk-pq-note">{professional.offer.matching.note}</p>
          <TextLink href="/locaties">
            {professional.offer.matching.linkLabel}
          </TextLink>
        </aside>
      </section>

      <section
        className="zk-pq-section zk-pq-crisis"
        id="professionals-crisiskamer"
        aria-labelledby="professionals-crisiskamer-heading"
      >
        <span className="zk-pq-eyebrow">{professional.crisisRoom.eyebrow}</span>
        <div className="zk-pq-crisis-layout">
          <div>
            <h2 id="professionals-crisiskamer-heading">
              {professional.crisisRoom.heading}
            </h2>
            <p>{professional.crisisRoom.text}</p>
            <p className="zk-pq-note">{professional.crisisRoom.note}</p>
          </div>
          <Link
            href={professional.crisisRoom.href}
            className="button button-teal zk-pq-crisis-action"
          >
            {professional.crisisRoom.linkLabel}
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section
        className="zk-pq-section"
        id="professionals-voorbereiden"
        aria-labelledby="professionals-voorbereiden-heading"
      >
        <span className="zk-pq-eyebrow">
          {professional.preparation.eyebrow}
        </span>
        <div className="zk-pq-section-head">
          <h2 id="professionals-voorbereiden-heading">
            {professional.preparation.heading}
          </h2>
          <p>{professional.preparation.intro}</p>
        </div>
        <ul className="zk-pq-checklist">
          {professional.preparation.items.map(item => (
            <li key={item}>
              <Check size={18} aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <p className="zk-pq-note">
          <strong>{professional.contact.safeNote}</strong>{" "}
          {professional.contact.safeNext}
        </p>
        <ol className="zk-pq-steps">
          {professional.preparation.steps.map(item => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
        <TextLink href="/aanmelden">
          {professional.preparation.linkLabel}
        </TextLink>
      </section>

      <section
        className="zk-pq-section"
        id="professionals-voor-start"
        aria-labelledby="professionals-voor-start-heading"
      >
        <span className="zk-pq-eyebrow">
          {professional.beforeStart.eyebrow}
        </span>
        <div className="zk-pq-section-head">
          <h2 id="professionals-voor-start-heading">
            {professional.beforeStart.heading}
          </h2>
          <p>{professional.beforeStart.intro}</p>
        </div>
        <div className="zk-pq-grid zk-pq-grid--two zk-pq-grid--plain">
          {professional.beforeStart.items.map(item => (
            <article className="zk-pq-topic" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section
        className="zk-pq-section"
        id="professionals-plan"
        aria-labelledby="professionals-plan-heading"
      >
        <span className="zk-pq-eyebrow">{professional.plan.eyebrow}</span>
        <div className="zk-pq-section-head">
          <h2 id="professionals-plan-heading">{professional.plan.heading}</h2>
          <p>{professional.plan.intro}</p>
          <p>{professional.plan.text}</p>
        </div>
        <h3 className="zk-pq-subheading">{professional.plan.examplesTitle}</h3>
        <p className="zk-pq-note">{professional.plan.examplesNote}</p>
        <div className="zk-pq-grid zk-pq-grid--three zk-pq-examples zk-pq-grid--swipe-small">
          {professional.plan.examples.map(example => (
            <article className="zk-pq-card" key={example.title}>
              <h3>{example.title}</h3>
              <dl>
                {(["goal", "step", "people", "progress"] as const).map(key => (
                  <div key={key}>
                    <dt>{professional.plan.exampleLabels[key]}</dt>
                    <dd>{example[key]}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
        <div className="zk-pq-grid zk-pq-grid--three zk-pq-grid--plain">
          {professional.plan.coordination.map(item => (
            <article className="zk-pq-topic" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
        <div className="zk-pq-link-row">
          <TextLink href="/werkwijze">
            {professional.plan.workingLabel}
          </TextLink>
          <TextLink href="/ons-team">{professional.plan.teamLabel}</TextLink>
          <TextLink href="/over-ons">{professional.plan.aboutLabel}</TextLink>
          <TextLink href="/ons-team">
            {professional.plan.qualityLabel}
          </TextLink>
        </div>
      </section>

      <section
        className="zk-pq-section"
        id="professionals-financiering"
        aria-labelledby="professionals-financiering-heading"
      >
        <span className="zk-pq-eyebrow">{professional.funding.eyebrow}</span>
        <div className="zk-pq-section-head">
          <h2 id="professionals-financiering-heading">
            {professional.funding.heading}
          </h2>
          <p>{professional.funding.intro}</p>
        </div>
        <div className="zk-pq-grid zk-pq-grid--three zk-pq-grid--plain">
          {professional.funding.items.map(item => (
            <article className="zk-pq-topic" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
        <p className="zk-pq-note zk-pq-rule-note">
          {professional.funding.routeNote}
        </p>
        <div className="zk-pq-funding-links">
          <TextLink href="/18-jaar-en-dan">
            {professional.funding.transitionLabel}
          </TextLink>
          <div className="zk-pq-sources">
            <SourceLink source={sources.toegang} />
            <SourceLink source={sources.achttien} />
          </div>
        </div>
      </section>

      <section
        className="zk-pq-section"
        id="professionals-documenten"
        aria-labelledby="professionals-documenten-heading"
      >
        <span className="zk-pq-eyebrow">{professional.documents.eyebrow}</span>
        <h2 id="professionals-documenten-heading">
          {professional.documents.heading}
        </h2>
        <dl className="zk-pq-registrations">
          <div>
            <dt>{professional.documents.kvkLabel}</dt>
            <dd>{site.kvk}</dd>
          </div>
          <div>
            <dt>{professional.documents.agbLabel}</dt>
            <dd>{site.agb}</dd>
          </div>
          <div>
            <dt>{professional.documents.addressLabel}</dt>
            <dd>
              {site.address}
              <br />
              {site.postalCode} {site.city}
            </dd>
          </div>
        </dl>
        <p className="zk-pq-note">{professional.documents.registrationNote}</p>
        <p className="zk-pq-note">{professional.documents.qualityNote}</p>
        <h3 className="zk-pq-subheading">
          {professional.documents.statusTitle}
        </h3>
        <div className="zk-pq-grid zk-pq-grid--three zk-pq-grid--plain">
          {professional.documents.statusItems.map(item => (
            <article className="zk-pq-topic" key={item.title}>
              <h4>{item.title}</h4>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
        <TextLink href="/ons-team">
          {professional.documents.qualityLabel}
        </TextLink>
      </section>
    </div>
  );
}

/** Eigen uitgangspunten en landelijke normuitleg zijn bewust afzonderlijke secties. */
export function QualityContent() {
  return (
    <div className="zk-pq zk-pq--quality">
      <PageOverview label={quality.overviewLabel} items={quality.overview} />
      <div className="zk-pq-introduction zk-pq-quality-introduction">
        <span className="zk-pq-eyebrow">{quality.introduction.eyebrow}</span>
        <h2>{quality.introduction.heading}</h2>
        <p>{quality.introduction.text}</p>
      </div>

      <section
        className="zk-pq-section"
        id="kwaliteit-uitgangspunten"
        aria-labelledby="kwaliteit-uitgangspunten-heading"
      >
        <span className="zk-pq-eyebrow">{quality.principles.eyebrow}</span>
        <h2 id="kwaliteit-uitgangspunten-heading">
          {quality.principles.heading}
        </h2>
        <div className="zk-pq-grid zk-pq-grid--three">
          {quality.principles.items.map(item => (
            <article className="zk-pq-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
        <div className="zk-pq-link-row">
          <TextLink href="/werkwijze">
            {quality.principles.workingLabel}
          </TextLink>
          <TextLink href="/ons-team">{quality.principles.teamLabel}</TextLink>
        </div>
      </section>

      <section
        className="zk-pq-section"
        id="kwaliteit-jij"
        aria-labelledby="kwaliteit-jij-heading"
      >
        <span className="zk-pq-eyebrow">{quality.jij.eyebrow}</span>
        <div className="zk-pq-section-head">
          <h2 id="kwaliteit-jij-heading">{quality.jij.heading}</h2>
          <p>{quality.jij.intro}</p>
        </div>
        <div className="zk-pq-grid zk-pq-grid--three zk-pq-grid--plain">
          {quality.jij.items.map((item, index) => (
            <article className="zk-pq-topic" key={item.title}>
              <span className="zk-pq-theme-number" aria-hidden="true">
                0{index + 1}
              </span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
        <div className="zk-pq-sources">
          <p className="zk-pq-note">{quality.jij.note}</p>
          <SourceLink source={sources.jij} />
        </div>
      </section>

      <section
        className="zk-pq-section"
        id="kwaliteit-veiligheid"
        aria-labelledby="kwaliteit-veiligheid-heading"
      >
        <span className="zk-pq-eyebrow">{quality.safety.eyebrow}</span>
        <div className="zk-pq-section-head">
          <h2 id="kwaliteit-veiligheid-heading">{quality.safety.heading}</h2>
          <p>{quality.safety.intro}</p>
        </div>
        <div className="zk-pq-meldcode">
          <h3>{quality.safety.stepsTitle}</h3>
          <ol className="zk-pq-meldcode-steps">
            {quality.safety.steps.map(step => (
              <li key={step.title}>
                <div>
                  <h4>{step.title}</h4>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="zk-pq-note">
            <strong>{quality.safety.note}</strong>
          </p>
        </div>
        <div className="zk-pq-sources">
          <p className="zk-pq-note">{quality.safety.scopeNote}</p>
          <SourceLink source={sources.meldcode} />
          <SourceLink source={sources.meldcodeToezicht} />
        </div>
        <p className="zk-pq-note zk-pq-rule-note">
          {quality.safety.urgentNote}
        </p>
      </section>

      <section
        className="zk-pq-section"
        id="kwaliteit-leren"
        aria-labelledby="kwaliteit-leren-heading"
      >
        <span className="zk-pq-eyebrow">{quality.learning.eyebrow}</span>
        <div className="zk-pq-section-head">
          <h2 id="kwaliteit-leren-heading">{quality.learning.heading}</h2>
          <p>{quality.learning.intro}</p>
        </div>
        <div className="zk-pq-grid zk-pq-grid--two zk-pq-grid--plain">
          {quality.learning.items.map(item => (
            <article className="zk-pq-topic" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
        <div className="zk-pq-link-row">
          <TextLink href={quality.learning.bigHref}>
            {quality.learning.bigLabel}
          </TextLink>
          <TextLink href={quality.learning.skjHref}>
            {quality.learning.skjLabel}
          </TextLink>
        </div>
      </section>

      <section
        className="zk-pq-section"
        id="kwaliteit-steun"
        aria-labelledby="kwaliteit-steun-heading"
      >
        <span className="zk-pq-eyebrow">{quality.support.eyebrow}</span>
        <h2 id="kwaliteit-steun-heading">{quality.support.heading}</h2>
        <div className="zk-pq-grid zk-pq-grid--three">
          {quality.support.items.map(item => (
            <article className="zk-pq-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <TextLink href={item.href}>{item.label}</TextLink>
            </article>
          ))}
        </div>
        <p className="zk-pq-note zk-pq-rule-note">{quality.support.logoNote}</p>
      </section>

      <section
        className="zk-pq-transparency"
        id="kwaliteit-afspraken"
        aria-labelledby="kwaliteit-afspraken-heading"
      >
        <span className="zk-pq-eyebrow">{quality.transparency.eyebrow}</span>
        <h2 id="kwaliteit-afspraken-heading">{quality.transparency.heading}</h2>
        <p>{quality.transparency.text}</p>
        <p>{quality.transparency.next}</p>
        <MailAction
          subject={quality.transparency.subject}
          body={quality.transparency.body}
          describedBy="kwaliteit-mail-note kwaliteit-contact-safety"
        >
          {quality.transparency.label}
        </MailAction>
        <p className="zk-pq-note" id="kwaliteit-mail-note">
          {quality.transparency.mailNote}
        </p>
        <p className="zk-pq-note" id="kwaliteit-contact-safety">
          <strong>{quality.transparency.safeNote}</strong>
        </p>
        <div className="zk-pq-link-row">
          <TextLink href="/contact">
            {quality.transparency.contactLabel}
          </TextLink>
          <TextLink href="/voor-verwijzers">
            {quality.transparency.professionalLabel}
          </TextLink>
        </div>
      </section>
    </div>
  );
}

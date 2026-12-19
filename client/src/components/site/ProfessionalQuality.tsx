import React from "react";
import { ArrowUpRight, Check, ClipboardCheck } from "lucide-react";
import { Link } from "wouter";
import { site, woonlocaties } from "../../content/site";
import {
  professionalQualitySources as sources,
  professionalsContent as professional,
  qualityContent as quality,
} from "../../content/professional-quality";
import { FactsheetLink } from "./Downloads";
import { ResponsiveRail } from "./ResponsiveRail";
import { SuitabilityCheck } from "./SuitabilityCheck";
import "./ProfessionalQuality.css";

type OverviewItem = {
  readonly id: string;
  readonly label: string;
  readonly icon?: "clipboard-check";
};

function PageOverview({
  label,
  items,
  variant,
}: {
  label: string;
  items: readonly OverviewItem[];
  variant?: "referrer";
}) {
  return (
    <nav
      className={`zk-pq-overview${variant ? ` zk-pq-overview--${variant}` : ""}`}
      aria-label={label}
    >
      <span>{label}</span>
      <ul>
        {items.map(item => (
          <li
            key={item.id}
            className={variant ? "zk-referrer-overview-item" : undefined}
          >
            <a href={`#${item.id}`}>
              <span>{item.label}</span>
              {variant && (item.icon === "clipboard-check" ? <ClipboardCheck size={16} aria-hidden="true" /> : <ArrowUpRight size={16} aria-hidden="true" />)}
            </a>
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

/** Pagina-inhoud binnen de bestaande Subpage-container; geen eigen H1/main. */
export function ProfessionalsContent() {
  const [showAllFaq, setShowAllFaq] = React.useState(false);
  const faqItems = showAllFaq
    ? professional.faq.items
    : professional.faq.items.slice(0, 4);

  return (
    <div className="zk-pq zk-pq--professional zk-referrer-page">
      <PageOverview
        label={professional.overviewLabel}
        items={professional.overview}
        variant="referrer"
      />

      <section className="zk-referrer-intro" aria-label="Kerninformatie voor verwijzers">
        <dl className="zk-referrer-facts">
          <div>
            <dt>Doelgroep</dt>
            <dd>12 tot 23 jaar</dd>
          </div>
          <div>
            <dt>Woonlocaties</dt>
            <dd>De Linde · Babberich<br />De Eik · Arnhem</dd>
          </div>
          <div>
            <dt>Ambulante begeleiding</dt>
            <dd>Arnhem, Zevenaar<br />en omgeving</dd>
          </div>
          <div>
            <dt>Crisiskamer</dt>
            <dd>Één op De Linde</dd>
          </div>
        </dl>
        <div className="zk-referrer-actions">
          <Link href="/contact#contact-vraag" className="button button-teal">
            Bespreek een hulpvraag
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link href="/zorg-en-begeleiding" className="button button-dark">
            Bekijk ons zorgaanbod
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section
        className="zk-pq-section zk-referrer-section"
        id="professionals-aanbod"
        aria-labelledby="professionals-aanbod-heading"
      >
        <div className="zk-pq-section-head">
          <span className="zk-pq-eyebrow">01 · Zorgaanbod</span>
          <h2 id="professionals-aanbod-heading">{professional.offer.heading}</h2>
          <p>{professional.offer.intro}</p>
        </div>
        <ResponsiveRail className="zk-referrer-offer-grid" label="Zorgaanbod voor verwijzers">
          {professional.offer.items.map(item => (
            <article
              className={`zk-referrer-offer-card${item.title === "Eén crisiskamer" ? " is-crisis" : ""}`}
              key={item.title}
            >
              <span className="zk-pq-eyebrow">{item.label}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              {"note" in item && <p className="zk-pq-note">{item.note}</p>}
              <TextLink href={item.href}>{item.linkLabel}</TextLink>
            </article>
          ))}
        </ResponsiveRail>
      </section>

      <section
        className="zk-pq-section zk-referrer-section zk-referrer-availability"
        id="professionals-beschikbaarheid"
        aria-labelledby="professionals-beschikbaarheid-heading"
      >
        <div className="zk-pq-section-head">
          <span className="zk-pq-eyebrow">{professional.availability.eyebrow}</span>
          <h2 id="professionals-beschikbaarheid-heading">{professional.availability.heading}</h2>
          <p>{professional.availability.intro}</p>
        </div>
        <div className="zk-referrer-availability-grid">
          {professional.availability.items.map(item => (
            <article className="zk-referrer-availability-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
              <strong>{professional.availability.status}</strong>
            </article>
          ))}
        </div>
      </section>

      <section
        className="zk-pq-section zk-referrer-section"
        id="professionals-passendheid"
        aria-labelledby="professionals-passendheid-heading"
      >
        <div className="zk-referrer-two-column">
          <div>
            <span className="zk-pq-eyebrow">02 · {professional.suitability.eyebrow}</span>
            <h2 id="professionals-passendheid-heading">{professional.suitability.heading}</h2>
            <p>{professional.suitability.intro}</p>
          </div>
          <div>
            <ul className="zk-referrer-checklist">
              {professional.suitability.items.map(item => (
                <li key={item}><Check size={17} aria-hidden="true" />{item}</li>
              ))}
            </ul>
            <p className="zk-pq-note">{professional.suitability.note}</p>
          </div>
        </div>
      </section>

      <section
        className="zk-pq-section zk-referrer-section zk-referrer-policy"
        id="professionals-beleid"
        aria-labelledby="professionals-beleid-heading"
      >
        <div className="zk-pq-section-head">
          <span className="zk-pq-eyebrow">{professional.policy.eyebrow}</span>
          <h2 id="professionals-beleid-heading">{professional.policy.heading}</h2>
          <p>{professional.policy.intro}</p>
          <p>{professional.policy.doelgroep}</p>
          <p>{professional.policy.context}</p>
        </div>
        <div className="zk-referrer-policy-disclosures">
          <details>
            <summary>{professional.policy.inclusion.title}</summary>
            <div className="zk-referrer-policy-content">
              <p>{professional.policy.inclusion.intro}</p>
              <ul className="zk-referrer-bullet-list">
                {professional.policy.inclusion.items.map(item => <li key={item}>{item}</li>)}
              </ul>
              <h3>{professional.policy.inclusion.conditionLabel}</h3>
              <p>{professional.policy.inclusion.condition}</p>
            </div>
          </details>
          <details>
            <summary>{professional.policy.exclusion.title}</summary>
            <div className="zk-referrer-policy-content">
              <p>{professional.policy.exclusion.intro}</p>
              <ul className="zk-referrer-bullet-list">
                {professional.policy.exclusion.items.map(item => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </details>
        </div>
      </section>

      <SuitabilityCheck />

      <section
        className="zk-pq-section zk-referrer-section"
        id="professionals-aanmelden"
        aria-labelledby="professionals-aanmelden-heading"
      >
        <div className="zk-pq-section-head">
          <span className="zk-pq-eyebrow">03 · {professional.admission.eyebrow}</span>
          <h2 id="professionals-aanmelden-heading">{professional.admission.heading}</h2>
          <p>{professional.admission.intro}</p>
        </div>
        <ol className="zk-referrer-steps">
          {professional.admission.steps.map(step => (
            <li key={step.title}>
              <span aria-hidden="true" />
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="zk-referrer-admission-details">
          {professional.admission.details.map(detail => (
            <article key={detail.title}>
              <h3>{detail.title}</h3>
              <p>{detail.text}</p>
            </article>
          ))}
        </div>
        <div className="zk-referrer-note-row">
          <p><strong>Handig bij het eerste overleg.</strong> {professional.admission.useful}</p>
          <p className="zk-pq-note">{professional.admission.note}</p>
        </div>
      </section>

      <section
        className="zk-pq-section zk-referrer-section"
        id="professionals-financiering"
        aria-labelledby="professionals-financiering-heading"
      >
        <div className="zk-pq-section-head">
          <span className="zk-pq-eyebrow">04 · {professional.fundingQuality.eyebrow}</span>
          <h2 id="professionals-financiering-heading">{professional.fundingQuality.heading}</h2>
        </div>
        <div className="zk-referrer-two-column zk-referrer-funding">
          <div>
            <h3>{professional.fundingQuality.fundingTitle}</h3>
            <ul className="zk-referrer-bullet-list">
              {professional.fundingQuality.fundingItems.map(item => <li key={item}>{item}</li>)}
            </ul>
          </div>
          <div>
            <h3>{professional.fundingQuality.qualityTitle}</h3>
            <p>{professional.fundingQuality.qualityText}</p>
            <p className="zk-referrer-registration">{professional.fundingQuality.registration}</p>
            <p className="zk-pq-note">{professional.fundingQuality.documentText}</p>
            <FactsheetLink />
            <div className="zk-referrer-links">
              <TextLink href="/ons-team">Ons team & deskundigheid</TextLink>
              <TextLink href="/werkwijze">Werkwijze en kwaliteit</TextLink>
            </div>
          </div>
        </div>
      </section>

      <section
        className="zk-pq-section zk-referrer-section zk-referrer-faq"
        id="professionals-faq"
        aria-labelledby="professionals-faq-heading"
      >
        <div className="zk-pq-section-head">
          <span className="zk-pq-eyebrow">{professional.faq.eyebrow}</span>
          <h2 id="professionals-faq-heading">{professional.faq.heading}</h2>
          <p>{professional.faq.intro}</p>
        </div>
        <div className="zk-referrer-faq-list">
          {faqItems.map(item => (
            <details key={item.question}>
              <summary>
                <span>{item.question}</span>
                <span className="zk-referrer-faq-indicator" aria-hidden="true">+</span>
              </summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
        {professional.faq.items.length > 4 && (
          <button
            type="button"
            className="zk-referrer-faq-toggle"
            aria-expanded={showAllFaq}
            onClick={() => setShowAllFaq(current => !current)}
          >
            <span>{showAllFaq ? "Verberg overige vragen" : "Bekijk alle veelgestelde vragen"}</span>
            <span aria-hidden="true">{showAllFaq ? "−" : "+"}</span>
          </button>
        )}
      </section>

      <section
        className="zk-referrer-contact"
        id="professionals-contact"
        aria-labelledby="professionals-contact-heading"
      >
        <div>
          <span className="zk-pq-eyebrow">05 · {professional.contact.eyebrow}</span>
          <h2 id="professionals-contact-heading">{professional.contact.heading}</h2>
          <p>{professional.contact.text}</p>
          <div className="zk-referrer-contact-methods" aria-label="Contactmogelijkheden">
            <a className="zk-referrer-contact-method" href={site.tel}>
              <span>Telefoon</span>
              <strong>{site.phone}</strong>
            </a>
            <a className="zk-referrer-contact-method" href={`mailto:${site.email}`}>
              <span>E-mail</span>
              <strong>{site.email}</strong>
            </a>
          </div>
        </div>
        <div className="zk-referrer-contact-actions">
          <Link href="/contact#contact-vraag" className="button button-teal">
            {professional.contact.questionLabel}
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link href="/contact#contact-vraag" className="button button-dark">
            {professional.contact.crisisLabel}
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <p className="zk-pq-note">{professional.contact.safety}</p>
        </div>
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

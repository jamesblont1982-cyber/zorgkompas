import React from "react";
import {
  ArrowUpRight,
  Building2,
  Check,
  ClipboardList,
  Compass,
  HeartHandshake,
  UserRound,
  UsersRound,
} from "lucide-react";
import { Link } from "wouter";
import { careAudience, pages } from "../../content/site";
import { woonlocaties } from "../../content/locations";
import { contactChannels } from "../../content/contact-channels";
import { firstContactNote, safeContactNote } from "../../content/contact";
import {
  homepageCopy,
  homePhotos,
  homeAudiences,
  homeOffer,
  homePrinciples,
  homeLocationPhotos,
} from "../../content/homepage";
import { contactIcons } from "./Contact";
import { PartnersSection } from "./Partners";
import "./HomeRenewal.css";

const audienceIcons = {
  jongeren: UserRound,
  ouders: UsersRound,
  verwijzers: ClipboardList,
} as const;

const careOfferIcons = {
  wonen: Building2,
  ambulant: HeartHandshake,
  studio: Compass,
} as const;

function HomeLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className="text-link">
      {children}
      <ArrowUpRight size={17} aria-hidden="true" />
    </Link>
  );
}

function PhotoCredit({
  photo,
}: {
  photo: (typeof homeLocationPhotos)["de-linde"];
}) {
  return (
    <figcaption className="home-photo-credit">
      <span>{photo.caption}</span>
      <span>
        <a href={photo.sourceHref} target="_blank" rel="noopener noreferrer">
          {photo.author}
        </a>
        {" · "}
        <a href={photo.licenseHref} target="_blank" rel="noopener noreferrer">
          {photo.license}
        </a>
      </span>
    </figcaption>
  );
}

export function HomeRenewal() {
  const [firstWord, ...remainingWords] = pages["/"].heading.split(" ");
  const hero = homePhotos.walking;
  return (
    <main id="main-content" className="home-page home-renewal" tabIndex={-1}>
      <section className="hero">
        <div className="container hero-layout">
          <div className="hero-copy">
            <span className="eyebrow">
              Voor jongeren van {careAudience.minAge} tot {careAudience.maxAge}{" "}
              jaar
            </span>
            <h1 className="home-headline">
              <span className="headline-first-word">
                <span className="headline-initial">{firstWord.charAt(0)}</span>
                {firstWord.slice(1)}
              </span>{" "}
              {remainingWords.join(" ")}
            </h1>
            <p>{pages["/"].intro}</p>
            <div className="hero-actions">
              <Link href="/zorg-en-begeleiding" className="button button-dark">
                Bekijk onze begeleiding
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/contact" className="button button-outline">
                Neem contact op
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <figure className="home-hero-photo">
            <div className="hero-visual">
              <img
                src={hero.src}
                srcSet={`${hero.small} 768w, ${hero.src} 1536w`}
                sizes="(max-width: 1000px) 100vw, 55vw"
                width={hero.width}
                height={hero.height}
                alt={hero.alt}
                fetchPriority="high"
              />
            </div>
            <figcaption className="home-photo-credit">
              AI-gegenereerd sfeerbeeld
            </figcaption>
          </figure>
        </div>
      </section>

      <section
        id="voor-wie"
        className="zk-help-guide home-audiences"
        aria-labelledby="help-guide-title"
      >
        <div className="container">
          <div className="zk-journey-heading">
            <div>
              <span className="eyebrow">{homepageCopy.audienceEyebrow}</span>
              <h2 id="help-guide-title">{homepageCopy.audienceHeading}</h2>
            </div>
            <p>{homepageCopy.audienceIntro}</p>
          </div>
          <div className="zk-help-panel">
            <div className="zk-help-audiences">
              {homeAudiences.map(item => {
                const Icon = audienceIcons[item.id];
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={`zk-help-choice home-audience-tile--${item.id}`}
                    aria-label={item.ariaLabel}
                  >
                    <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
                    <span className="home-audience-copy">
                      <span className="home-audience-label">{item.label}</span>
                      <span className="home-audience-subtitle">
                        {item.subtitle}
                      </span>
                    </span>
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
            <p className="zk-help-privacy">{homepageCopy.audiencePrivacy}</p>
          </div>
        </div>
      </section>

      <section
        id="begeleiding"
        className="home-offer care-section home-chapter"
        aria-labelledby="care-title"
      >
        <div className="container">
          <div className="section-heading home-offer-heading">
            <div>
              <span className="eyebrow">{homepageCopy.offerEyebrow}</span>
              <h2 id="care-title">
                {homepageCopy.offerTitleLine1}
                <br />
                <span>{homepageCopy.offerTitleLine2}</span>
              </h2>
            </div>
            <p>{homepageCopy.offerIntro}</p>
          </div>
          <div className="care-grid home-care-grid">
            {homeOffer.map(item => {
              const Icon = careOfferIcons[item.id];
              return (
                <article
                  className={`care-card care-${item.id} home-offer-card home-offer-${item.id}`}
                  key={item.id}
                >
                  <div className="care-top">
                    <span className="card-number">{item.number}</span>
                    <Icon size={22} aria-hidden="true" />
                  </div>
                  <span className="care-label">{item.label}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <ul>
                    {item.points.map(point => (
                      <li key={point}>
                        <Check size={15} aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href={item.href} className="care-link">
                    <span>{item.link}</span>
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
          <nav
            className="home-useful-links"
            aria-label="Vragen over de begeleiding"
          >
            <HomeLink href="/zorg-en-begeleiding#faq-title">
              Veelgestelde vragen over begeleiding
            </HomeLink>
          </nav>
        </div>
      </section>

      <section
        className="home-places home-chapter"
        aria-labelledby="home-locations-title"
      >
        <div className="container">
          <div className="home-chapter-heading">
            <span className="eyebrow">Onze woonlocaties</span>
            <h2 id="home-locations-title">Twee locaties. Een eigen plek.</h2>
          </div>
          <div className="home-visual-grid">
            {woonlocaties.map(location => {
              const photo = homeLocationPhotos[location.id];
              return (
                <article
                  className={`home-place home-place-${location.id}`}
                  key={location.id}
                >
                  <figure>
                    <img
                      src={photo.src}
                      width={photo.width}
                      height={photo.height}
                      alt={photo.alt}
                      loading="lazy"
                      decoding="async"
                    />
                    <PhotoCredit photo={photo} />
                  </figure>
                  <div className="home-place-copy">
                    <h3>
                      {location.name} <span>– {location.city}</span>
                    </h3>
                    <p>{location.summary}</p>
                    <HomeLink href={location.href}>
                      Ontdek {location.name}
                    </HomeLink>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section
        className="home-method home-chapter"
        aria-labelledby="method-title"
      >
        <div className="container">
          <div className="home-method-heading">
            <div>
              <span className="eyebrow">Onze werkwijze</span>
              <h2 id="method-title">{homepageCopy.methodHeading}</h2>
            </div>
            <p>{homepageCopy.methodIntro}</p>
          </div>
          <ol className="home-principles">
            {homePrinciples.map((principle, index) => (
              <li key={principle.title}>
                <span className="home-principle-number" aria-hidden="true">
                  0{index + 1}
                </span>
                <h3>{principle.title}</h3>
                <p>{principle.text}</p>
              </li>
            ))}
          </ol>
          <nav
            className="home-useful-links"
            aria-label="Meer over onze werkwijze"
          >
            <HomeLink href="/werkwijze">Meer over onze werkwijze</HomeLink>
            <HomeLink href="/een-dag-bij-zorgkompas">
              Een dag bij Zorgkompas
            </HomeLink>
          </nav>
        </div>
      </section>

      <section className="home-jobs" aria-labelledby="home-jobs-title">
        <div className="container home-jobs-inner">
          <div>
            <h2 id="home-jobs-title">{homepageCopy.jobsHeading}</h2>
            <p>{homepageCopy.jobsIntro}</p>
          </div>
          <Link href="/werken-bij" className="button button-outline">
            Bekijk vacatures
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="home-contact" aria-labelledby="home-contact-title">
        <div className="container">
          <div className="home-contact-heading">
            <h2 id="home-contact-title">{homepageCopy.contactHeading}</h2>
            <p>{homepageCopy.contactIntro}</p>
          </div>
          <div className="home-contact-channels">
            {contactChannels.map(channel => {
              const Icon = contactIcons[channel.id];
              return (
                <a
                  key={channel.id}
                  href={channel.href}
                  data-contact-channel={channel.id}
                  target={channel.external ? "_blank" : undefined}
                  rel={channel.external ? "noopener noreferrer" : undefined}
                >
                  <Icon size={22} aria-hidden="true" />
                  <span>
                    <strong>{channel.label}</strong>
                    <small>
                      {channel.id === "whatsapp"
                        ? "Voor een algemene vraag"
                        : channel.detail}
                    </small>
                  </span>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              );
            })}
          </div>
          <div className="home-contact-foot">
            <p>
              {firstContactNote} {safeContactNote}
            </p>
            <HomeLink href="/aanmelden">Bekijk de aanmeldroute</HomeLink>
          </div>
        </div>
      </section>
      <PartnersSection />
    </main>
  );
}

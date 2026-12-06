import React from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { careAudience, pages } from "../../content/site";
import { woonlocaties } from "../../content/locations";
import { contactChannels } from "../../content/contact-channels";
import { firstContactNote, safeContactNote } from "../../content/contact";
import {
  homepageCopy,
  homePhotos,
  homeOffer,
  homePrinciples,
  homeLocationPhotos,
} from "../../content/homepage";
import { contactIcons } from "./Contact";
import { HelpGuide } from "./UserJourney";
import { PartnersSection } from "./Partners";
import "./HomeRenewal.css";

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
  const support = homePhotos.support;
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
        id="begeleiding"
        className="home-offer home-chapter"
        aria-labelledby="care-title"
      >
        <div className="container">
          <div className="home-chapter-heading">
            <span className="eyebrow">Ons aanbod</span>
            <h2 id="care-title">{homepageCopy.offerHeading}</h2>
          </div>
          <div className="home-visual-grid">
            {homeOffer.map(item => (
              <article
                className={`home-offer-card home-offer-${item.id}`}
                key={item.id}
              >
                <figure>
                  {item.id === "wonen" ? (
                    <>
                      <img
                        src={homeLocationPhotos["de-linde"].src}
                        width={1280}
                        height={862}
                        alt={homeLocationPhotos["de-linde"].alt}
                        loading="lazy"
                        decoding="async"
                      />
                      <PhotoCredit photo={homeLocationPhotos["de-linde"]} />
                    </>
                  ) : (
                    <>
                      <img
                        src={support.src}
                        srcSet={`${support.small} 768w, ${support.src} 1536w`}
                        sizes="(max-width: 700px) 100vw, 50vw"
                        width={support.width}
                        height={support.height}
                        alt={support.alt}
                        loading="lazy"
                        decoding="async"
                      />
                      <figcaption className="home-photo-credit">
                        AI-gegenereerd sfeerbeeld, niet een woonlocatie
                      </figcaption>
                    </>
                  )}
                </figure>
                <div className="home-offer-copy">
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <HomeLink href={item.href}>{item.link}</HomeLink>
                </div>
              </article>
            ))}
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

      <HelpGuide />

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

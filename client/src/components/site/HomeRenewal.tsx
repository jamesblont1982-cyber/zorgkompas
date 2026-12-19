import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Building2,
  Check,
  ClipboardList,
  Compass,
  HeartHandshake,
  Mail,
  MessageCircle,
  Phone,
  UserRound,
  UsersRound,
} from "lucide-react";
import { Link } from "wouter";
import { careAudience, pages } from "../../content/site";
import { woonlocaties } from "../../content/locations";
import { firstContactNote, safeContactNote } from "../../content/contact";
import { contactChannels } from "../../content/contact-channels";
import {
  homepageCopy,
  homePhotos,
  homeAudiences,
  homeOffer,
  homePrinciples,
  homeLocationLogos,
} from "../../content/homepage";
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

const contactChannelIcons = {
  phone: Phone,
  whatsapp: MessageCircle,
  email: Mail,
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

function useCarousel<T extends HTMLElement = HTMLDivElement>(
  itemCount: number
) {
  const trackRef = useRef<T | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const updateActiveFromScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const slides = Array.from(track.children) as HTMLElement[];
    if (!slides.length) return;

    const maxScroll = track.scrollWidth - track.clientWidth;
    if (maxScroll <= 1) {
      setActiveIndex(0);
      return;
    }

    if (track.scrollLeft >= maxScroll - 8) {
      setActiveIndex(slides.length - 1);
      return;
    }

    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;
    const baseOffset = slides[0].offsetLeft;
    slides.forEach((slide, index) => {
      const distance = Math.abs(
        slide.offsetLeft - baseOffset - track.scrollLeft
      );
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });
    setActiveIndex(Math.min(closestIndex, itemCount - 1));
  }, [itemCount]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frameId: number | null = null;
    const handleScroll = () => {
      if (frameId !== null) return;
      frameId = window.requestAnimationFrame(() => {
        frameId = null;
        updateActiveFromScroll();
      });
    };
    track.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, [updateActiveFromScroll]);

  const scrollToSlide = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const slides = Array.from(track.children) as HTMLElement[];
    const target = slides[index];
    if (!target) return;
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const baseOffset = slides[0].offsetLeft;
    track.scrollTo({
      left: Math.max(0, target.offsetLeft - baseOffset),
      behavior: reducedMotion ? "auto" : "smooth",
    });
    setActiveIndex(index);
  }, []);

  return { trackRef, activeIndex, scrollToSlide };
}

function SliderDots({
  items,
  activeIndex,
  onSelect,
  groupLabel,
}: {
  items: readonly string[];
  activeIndex: number;
  onSelect: (index: number) => void;
  groupLabel: string;
}) {
  return (
    <div className="home-slider-dots" role="group" aria-label={groupLabel}>
      <button type="button" className="home-slider-arrow" disabled={activeIndex === 0} onClick={() => onSelect(activeIndex - 1)} aria-label={`Vorige kaart: ${groupLabel}`}>
        <ArrowUpRight size={18} style={{ transform: "rotate(-135deg)" }} aria-hidden="true" />
      </button>
      {items.map((title, index) => {
        const active = index === activeIndex;
        return (
          <button
            key={title}
            type="button"
            className={`home-slider-dot${active ? " is-active" : ""}`}
            aria-label={`Ga naar kaart ${index + 1} van ${items.length}: ${title}`}
            aria-pressed={active}
            onClick={() => onSelect(index)}
          >
            <span className="home-slider-dot-pill" aria-hidden="true" />
          </button>
        );
      })}
      <button type="button" className="home-slider-arrow" disabled={activeIndex === items.length - 1} onClick={() => onSelect(activeIndex + 1)} aria-label={`Volgende kaart: ${groupLabel}`}>
        <ArrowUpRight size={18} style={{ transform: "rotate(45deg)" }} aria-hidden="true" />
      </button>
    </div>
  );
}

export function HomeRenewal() {
  const [methodVisible, setMethodVisible] = useState(false);
  const methodSectionRef = useRef<HTMLElement | null>(null);
  const [firstWord, ...remainingWords] = pages["/"].heading.split(" ");
  const [offerFirstWord, ...offerRemainingWords] =
    homepageCopy.offerTitleLine1.split(" ");
  const hero = homePhotos.walking;
  const careCarousel = useCarousel(homeOffer.length);
  const locationsCarousel = useCarousel(woonlocaties.length);
  const methodCarousel = useCarousel<HTMLOListElement>(homePrinciples.length);
  const contactCarousel = useCarousel<HTMLOListElement>(4);

  useEffect(() => {
    const section = methodSectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") {
      setMethodVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setMethodVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.18 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <main id="main-content" className="home-page home-renewal" tabIndex={-1}>
      <section className="hero">
        <div className="container hero-layout">
          <div className="hero-copy">
            <span className="eyebrow">
              Voor jongeren van {careAudience.minAge} tot {careAudience.maxAge}{" "}
              jaar
            </span>
            <p className="home-mobile-tagline">
              Een plek om te groeien. Een kompas voor de toekomst.
            </p>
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
                srcSet={`${hero.small} 768w, ${hero.src} 1600w`}
                sizes="(max-width: 1000px) 100vw, 55vw"
                width={hero.width}
                height={hero.height}
                alt={hero.alt}
                loading="eager"
                decoding="async"
                fetchPriority="high"
              />
            </div>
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
              <span className="home-route-kicker">
                <Compass size={15} aria-hidden="true" />
                Kies uw route
              </span>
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
          <aside className="home-discovery-link" aria-labelledby="home-discovery-title">
            <Compass size={24} aria-hidden="true" />
            <div>
              <span className="home-route-kicker">Ontdek Zorgkompas</span>
              <h3 id="home-discovery-title">Bekijk Zorgkompas in je eigen tempo.</h3>
              <p>Maak kennis met onze locaties, begeleiding en een dag bij Zorgkompas.</p>
              <Link href="/ontdek-zorgkompas" className="text-link">
                Start de ontdekking <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="home-contact home-chapter" aria-labelledby="home-contact-title">
        <div className="container">
          <div className="home-contact-heading">
            <div>
              <span className="eyebrow">Eerste contact</span>
              <h2 id="home-contact-title">
                <span className="home-heading-accent">Samen</span> kijken naar wat passend is.
              </h2>
            </div>
            <p>{homepageCopy.contactIntro}</p>
          </div>

          <div className="home-contact-path" aria-labelledby="home-contact-path-title">
            <div className="home-contact-path-heading">
              <div>
                <h3 id="home-contact-path-title">Hoe werkt een eerste contact?</h3>
                <p>U hoeft nog geen dossier te sturen. We beginnen met de hoofdlijnen.</p>
              </div>
              <Link href="/aanmelden" className="home-contact-primary">
                Start met aanmelden
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </div>
            <ol
              className="home-contact-steps"
              ref={contactCarousel.trackRef}
              data-carousel="eerste-contact"
            >
              <li>
                <span>01</span>
                <strong>Neem contact op</strong>
                <p>Bel, mail of WhatsApp ons met uw vraag.</p>
              </li>
              <li>
                <span>02</span>
                <strong>Bespreek de hulpvraag</strong>
                <p>We bespreken op hoofdlijnen wat er nodig is en wie betrokken zijn.</p>
              </li>
              <li>
                <span>03</span>
                <strong>Kijk wat passend is</strong>
                <p>We verkennen samen welke begeleiding en route kunnen aansluiten.</p>
              </li>
              <li>
                <span>04</span>
                <strong>Spreek het vervolg af</strong>
                <p>Pas daarna maken we afspraken over een mogelijke volgende stap.</p>
              </li>
            </ol>
            <SliderDots
              items={[
                "Neem contact op",
                "Bespreek de hulpvraag",
                "Kijk wat passend is",
                "Spreek het vervolg af",
              ]}
              activeIndex={contactCarousel.activeIndex}
              onSelect={contactCarousel.scrollToSlide}
              groupLabel="Positie-indicatoren eerste contact"
            />
          </div>

          <nav className="home-contact-channels" aria-label="Neem contact op met Zorgkompas Groep">
            {contactChannels.map(channel => {
              const Icon = contactChannelIcons[channel.id];
              return (
                <a
                  key={channel.id}
                  href={channel.href}
                  data-contact-channel={channel.id}
                  target={channel.external ? "_blank" : undefined}
                  rel={channel.external ? "noopener noreferrer" : undefined}
                >
                  <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
                  <span>
                    <strong>{channel.label}</strong>
                    <small>{channel.detail}</small>
                  </span>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              );
            })}
          </nav>

          <div className="home-contact-foot">
            <p>
              {firstContactNote} {safeContactNote}
            </p>
            <div className="home-contact-links">
              <Link href="/aanmelden" className="text-link">
                Bekijk de aanmeldroute <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
              <Link href="/contact" className="text-link">
                Alle contactgegevens <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </div>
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
                <span className="home-heading-accent">{offerFirstWord}</span>{" "}
                {offerRemainingWords.join(" ")}
                <br />
                <span>{homepageCopy.offerTitleLine2}</span>
              </h2>
            </div>
            <p>{homepageCopy.offerIntro}</p>
          </div>
          <div
            className="care-grid home-care-grid"
            ref={careCarousel.trackRef}
            data-carousel="begeleiding"
          >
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
          <SliderDots
            items={homeOffer.map(item => item.title)}
            activeIndex={careCarousel.activeIndex}
            onSelect={careCarousel.scrollToSlide}
            groupLabel="Positie-indicatoren Onze begeleiding"
          />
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
            <span className="eyebrow">Woonlocaties in Gelderland</span>
            <h2 id="home-locations-title" aria-label="Waar persoonlijke aandacht en ontwikkeling samenkomen."><span className="home-heading-accent">Waar</span> persoonlijke aandacht en ontwikkeling samenkomen.</h2>
          </div>
          <div
            className="home-visual-grid"
            ref={locationsCarousel.trackRef}
            data-carousel="woonlocaties"
          >
            {woonlocaties.map(location => {
              const logo = homeLocationLogos[location.id];
              return (
                <article
                  className={`home-place home-place-${location.id}`}
                  key={location.id}
                >
                  <figure className="home-place-logo-figure">
                    <Link
                      href={location.href}
                      className="home-place-logo-link"
                      aria-label={`${location.name} – ${location.city} bekijken`}
                    >
                      <img
                        src={logo.src}
                        width={logo.width}
                        height={logo.height}
                        alt={logo.alt}
                        loading="lazy"
                        decoding="async"
                      />
                    </Link>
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
          <SliderDots
            items={woonlocaties.map(
              location => `${location.name} – ${location.city}`
            )}
            activeIndex={locationsCarousel.activeIndex}
            onSelect={locationsCarousel.scrollToSlide}
            groupLabel="Positie-indicatoren Onze woonlocaties"
          />
        </div>
      </section>

      <section
        ref={methodSectionRef}
        className="home-method home-chapter"
        data-method-visible={methodVisible ? "true" : "false"}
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
          <ol
            className="home-principles"
            ref={methodCarousel.trackRef}
            data-carousel="werkwijze"
          >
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
          <SliderDots
            items={homePrinciples.map(principle => principle.title)}
            activeIndex={methodCarousel.activeIndex}
            onSelect={methodCarousel.scrollToSlide}
            groupLabel="Positie-indicatoren Zo begeleiden we"
          />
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
      <PartnersSection />
    </main>
  );
}

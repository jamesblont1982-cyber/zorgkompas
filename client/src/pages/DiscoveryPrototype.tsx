import React, { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, Check, Compass, ExternalLink, MapPin, Play, Sparkles } from "lucide-react";
import { Header, Footer } from "../components/site/Shell";
import { Link } from "wouter";
import { dayMoments as officialDayMoments } from "../content/experience";
import "../components/site/DiscoveryPrototype.css";

const videoSource = "/manus-storage/public/de-linde-promotional-video_a10b59a2.mp4";
const videoPoster = "/images/locations/de-linde/01-buitenaanzicht.webp";
const heroImage = "/images/locations/de-linde/de-linde-hero-aangeleverd.png";

const chapters = [
  { number: "01", label: "Woonlocaties", id: "discovery-locations" },
  { number: "02", label: "Begeleiding", id: "discovery-guidance" },
  { number: "03", label: "Een dag", id: "discovery-day" },
  { number: "04", label: "Kennismaken", id: "discovery-meet" },
] as const;

const lindeGallery = [
  {
    label: "Buiten",
    caption: "Buitenaanzicht van De Linde",
    alt: "Buitenaanzicht van woonlocatie De Linde in Babberich",
    src: "/images/locations/de-linde/01-buitenaanzicht.webp",
    mobileSrc: "/images/locations/de-linde/01-buitenaanzicht-mobile.webp",
  },
  {
    label: "Woonkamer",
    caption: "Gemeenschappelijke woonkamer",
    alt: "Gemeenschappelijke woonkamer van De Linde",
    src: "/images/locations/de-linde/02-woonkamer-20261211.jpeg",
    mobileSrc: "/images/locations/de-linde/02-woonkamer-20261211-mobile.webp",
  },
  {
    label: "Keuken",
    caption: "Keuken en eethoek",
    alt: "Gemeenschappelijke keuken en eethoek van De Linde",
    src: "/images/locations/de-linde/03-keuken-eethoek-20261211.jpeg",
    mobileSrc: "/images/locations/de-linde/03-keuken-eethoek-20261211-mobile.webp",
  },
  {
    label: "Slaapkamer",
    caption: "Slaapkamer in de woongroep",
    alt: "Slaapkamer van De Linde met bed, kledingkast en planten",
    src: "/images/locations/de-linde/04-slaapkamer-20261211.webp",
    mobileSrc: "/images/locations/de-linde/04-slaapkamer-20261211-mobile.webp",
  },
] as const;

const guidanceThemes = [
  {
    label: "Eigen regie",
    number: "01",
    text: "We bieden structuur en ruimte voor eigen regie. Je bespreekt wat je wilt leren en welke steun daarbij past.",
    accent: "Jouw eigen keuzes",
  },
  {
    label: "Zelfstandigheid",
    number: "02",
    text: "Je oefent in het dagelijks leven met koken, boodschappen, huishouden, plannen en verantwoordelijkheid voor afspraken.",
    accent: "Dagelijks oefenen",
  },
  {
    label: "Persoonlijke aandacht",
    number: "03",
    text: "Vanuit Gentle Teaching en presentie luisteren we aandachtig en sluiten we aan bij wat voor jou belangrijk is, ook als iets moeilijk gaat.",
    accent: "Relatie en vertrouwen",
  },
  {
    label: "Ontwikkeling",
    number: "04",
    text: "In een persoonlijk begeleidingsplan verbinden we jouw doelen aan concrete afspraken. Samen evalueren we wat helpt en stellen we bij wanneer dat nodig is.",
    accent: "Doelen en groei",
  },
] as const;

const dayMoments = officialDayMoments.map(moment => ({
  time: moment.period,
  marker: "illustratief",
  text: `${moment.situation} ${moment.ownChoice}`,
}));

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  return reduced;
}

function PrototypeButton({
  children,
  onClick,
  variant = "light",
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "light" | "dark" | "outline";
  className?: string;
}) {
  return (
    <button type="button" className={`discovery-button discovery-button--${variant} ${className}`} onClick={onClick}>
      {children}
    </button>
  );
}

function ContentNotice({ children }: { children: React.ReactNode }) {
  return (
    <div className="discovery-content-notice" role="note">
      <Sparkles size={18} aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}

export default function DiscoveryPrototype() {
  const reducedMotion = useReducedMotion();
  const [activeChapter, setActiveChapter] = useState("01");
  const [selectedLocation, setSelectedLocation] = useState<"linde" | "boulevard">("linde");
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [guidanceIndex, setGuidanceIndex] = useState(0);
  const [dayIndex, setDayIndex] = useState(0);
  const [heroMedia, setHeroMedia] = useState<"photo" | "video">("photo");

  useEffect(() => {
    document.title = "Ontdek Zorgkompas | Een plek waar ontwikkeling begint";
    return () => {
      document.title = "Zorgkompas Groep";
    };
  }, []);

  const selectedGalleryImage = lindeGallery[galleryIndex];
  const selectedGuidance = guidanceThemes[guidanceIndex];
  const selectedDay = dayMoments[dayIndex];

  const scrollTo = (id: string, chapter = activeChapter) => {
    setActiveChapter(chapter);
    document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  };

  const nextGalleryImage = (direction: 1 | -1) => {
    setGalleryIndex(current => (current + direction + lindeGallery.length) % lindeGallery.length);
  };

  const chapterProgress = useMemo(() => {
    const current = chapters.findIndex(chapter => chapter.number === activeChapter);
    return `${String(current + 1).padStart(2, "0")} / ${String(chapters.length).padStart(2, "0")}`;
  }, [activeChapter]);

  return (
    <div className="site-shell discovery-shell">
      <Header />
      <main id="main-content" className="discovery-page" tabIndex={-1}>
        <section className="discovery-hero" aria-labelledby="discovery-title">
          <div className="discovery-hero-route" aria-hidden="true">
            <span className="discovery-hero-route-line discovery-hero-route-line--one" />
            <span className="discovery-hero-route-line discovery-hero-route-line--two" />
            <span className="discovery-hero-route-point discovery-hero-route-point--one" />
            <span className="discovery-hero-route-point discovery-hero-route-point--two" />
          </div>
          <div className="discovery-container discovery-hero-grid">
            <div className="discovery-hero-copy">
              <p className="discovery-overline"><Compass size={17} aria-hidden="true" /> Ontdek Zorgkompas</p>
              <h1 id="discovery-title">Een plek om jezelf te ontwikkelen.</h1>
              <p className="discovery-hero-intro">Met persoonlijke begeleiding, ruimte om te groeien en aandacht voor wie jij bent.</p>
              <p className="discovery-hero-tagline">Een plek ontdekken. Een verhaal beleven. Een toekomst zien groeien.</p>
              <div className="discovery-hero-actions">
                <PrototypeButton variant="light" onClick={() => scrollTo("discovery-locations", "01")}>
                  Ontdek onze woonlocaties <ArrowDown size={17} aria-hidden="true" />
                </PrototypeButton>
                <Link href="/contact" className="discovery-button discovery-button--hero-outline">
                  Maak kennis met Zorgkompas <ArrowRight size={17} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="discovery-hero-media">
              <div className="discovery-media-topline">
                <div className="discovery-media-label"><span>01</span> De Linde · Babberich</div>
                <div className="discovery-media-switch" role="group" aria-label="Kies het hero-beeld">
                  <button type="button" className={heroMedia === "photo" ? "is-selected" : ""} aria-pressed={heroMedia === "photo"} onClick={() => setHeroMedia("photo")}>Foto</button>
                  <button type="button" className={heroMedia === "video" ? "is-selected" : ""} aria-pressed={heroMedia === "video"} onClick={() => setHeroMedia("video")}>Video</button>
                </div>
              </div>
              <div className="discovery-hero-visual">
                {heroMedia === "photo" ? (
                  <img src={heroImage} width={1672} height={941} alt="Buitenaanzicht van woonlocatie De Linde in Babberich" loading="eager" />
                ) : (
                  <div className="discovery-video-frame discovery-video-frame--hero">
                    <video
                      controls
                      playsInline
                      preload="metadata"
                      poster={videoPoster}
                      width={1920}
                      height={1080}
                      aria-label="Cinematografische video van woonlocatie De Linde in Babberich"
                    >
                      <source src={videoSource} type="video/mp4" />
                      Je browser ondersteunt geen HTML5-video.
                    </video>
                    <span className="discovery-video-hint"><Play size={14} fill="currentColor" aria-hidden="true" /> Bekijk met eigen bediening</span>
                  </div>
                )}
              </div>
              <p className="discovery-media-caption">{heroMedia === "photo" ? "Een echte foto van De Linde. Bekijk rustig de woonomgeving." : "Echte beelden van De Linde. Rustig kijken, zelf het tempo bepalen."}</p>
            </div>
          </div>
        </section>

        <div className="discovery-progress-wrap" aria-label={`Hoofdstuk ${chapterProgress}`}>
          <div className="discovery-container discovery-progress">
            <span className="discovery-progress-label">Jouw ontdekking</span>
            <span className="discovery-progress-line" aria-hidden="true"><span style={{ width: `${(Number(activeChapter) / chapters.length) * 100}%` }} /></span>
            <span className="discovery-progress-count">{chapterProgress}</span>
          </div>
        </div>

        <nav id="discovery-chapters" className="discovery-container discovery-chapter-nav" aria-label="Ontdek de hoofdstukken">
          <div className="discovery-section-intro discovery-section-intro--nav">
            <p className="discovery-overline">De route begint hier</p>
            <h2>Volg wat bij jou past.</h2>
            <p>Vier hoofdstukken om Zorgkompas in je eigen tempo te leren kennen.</p>
          </div>
          <div className="discovery-chapter-grid">
            {chapters.map(chapter => (
              <button
                key={chapter.number}
                type="button"
                className={`discovery-chapter-card${activeChapter === chapter.number ? " is-active" : ""}`}
                aria-current={activeChapter === chapter.number ? "step" : undefined}
                onClick={() => scrollTo(chapter.id, chapter.number)}
              >
                <span className="discovery-chapter-number">{chapter.number}</span>
                <span className="discovery-chapter-label">{chapter.label}</span>
                <ArrowDown size={17} aria-hidden="true" />
              </button>
            ))}
          </div>
        </nav>

        <section id="discovery-locations" className="discovery-section discovery-section--locations" aria-labelledby="locations-title">
          <div className="discovery-container">
            <div className="discovery-section-heading">
              <p className="discovery-overline">Hoofdstuk 01 · Woonlocaties</p>
              <h2 id="locations-title">Ontdek een plek die eigen voelt.</h2>
              <p>Een woonomgeving is meer dan een adres. Kijk rustig rond en ontdek wat al bevestigd is over onze locaties.</p>
            </div>
            <div className="discovery-location-switcher" role="tablist" aria-label="Kies een woonlocatie">
              <button type="button" role="tab" aria-selected={selectedLocation === "linde"} className={selectedLocation === "linde" ? "is-selected" : ""} onClick={() => setSelectedLocation("linde")}>
                <span>01</span><strong>De Linde</strong><small>Babberich</small>
              </button>
              <button type="button" role="tab" aria-selected={selectedLocation === "boulevard"} className={selectedLocation === "boulevard" ? "is-selected" : ""} onClick={() => setSelectedLocation("boulevard")}>
                <span>02</span><strong>De Eik</strong><small>Arnhem</small>
              </button>
            </div>
            {selectedLocation === "linde" ? (
              <div className="discovery-location-panel" role="tabpanel" aria-label="De Linde in Babberich">
                <div className="discovery-gallery">
                  <div className="discovery-gallery-image-wrap">
                    <picture>
                      <source media="(max-width: 720px)" srcSet={selectedGalleryImage.mobileSrc} />
                      <img src={selectedGalleryImage.src} alt={selectedGalleryImage.alt} width={1672} height={941} loading={galleryIndex === 0 ? "eager" : "lazy"} />
                    </picture>
                    <div className="discovery-gallery-counter">{String(galleryIndex + 1).padStart(2, "0")} <span>/</span> {String(lindeGallery.length).padStart(2, "0")}</div>
                    <div className="discovery-gallery-controls">
                      <button type="button" onClick={() => nextGalleryImage(-1)} aria-label="Vorige foto"><ArrowLeft size={19} aria-hidden="true" /></button>
                      <button type="button" onClick={() => nextGalleryImage(1)} aria-label="Volgende foto"><ArrowRight size={19} aria-hidden="true" /></button>
                    </div>
                  </div>
                  <div className="discovery-gallery-copy">
                    <div className="discovery-location-kicker"><MapPin size={16} aria-hidden="true" /> De Linde · Babberich</div>
                    <h3>Een huiselijke woonomgeving om in beweging te komen.</h3>
                    <p>Bekijk de originele beelden van het buitenaanzicht, de woonkamer, de keuken en de slaapkamers. Jij kiest zelf waar je begint.</p>
                    <div className="discovery-gallery-tabs" role="tablist" aria-label="Onderdelen van De Linde">
                      {lindeGallery.map((image, index) => (
                        <button key={image.label} type="button" role="tab" aria-selected={galleryIndex === index} className={galleryIndex === index ? "is-selected" : ""} onClick={() => setGalleryIndex(index)}>
                          <span>{String(index + 1).padStart(2, "0")}</span>{image.label}
                        </button>
                      ))}
                    </div>
                    <p className="discovery-gallery-caption">{selectedGalleryImage.caption} <span>· Aangeleverd door Zorgkompas Groep</span></p>
                  </div>
                </div>
                <div className="discovery-location-video">
                  <div>
                    <p className="discovery-overline">Beleef De Linde</p>
                    <h3>Een plek om thuis te komen.</h3>
                    <p>Een korte cinematografische kennismaking met De Linde in Babberich.</p>
                  </div>
                  <div className="discovery-video-frame">
                    <video controls playsInline preload="metadata" poster={videoPoster} width={1920} height={1080} aria-label="Video van De Linde in Babberich">
                      <source src={videoSource} type="video/mp4" />
                      Je browser ondersteunt geen HTML5-video.
                    </video>
                  </div>
                </div>
              </div>
            ) : (
              <div className="discovery-location-pending" role="tabpanel" aria-label="De Eik in Arnhem">
                <div className="discovery-pending-mark"><Compass size={31} aria-hidden="true" /></div>
                <div>
                  <p className="discovery-overline">De Eik · Arnhem</p>
                  <h3>Foto&apos;s volgen binnenkort.</h3>
                  <p>De beelden van deze locatie worden binnenkort toegevoegd.</p>
                  <Link href="/locaties/de-eik" className="discovery-inline-link">Bekijk de bestaande De Eik-pagina <ExternalLink size={16} aria-hidden="true" /></Link>
                </div>
              </div>
            )}
          </div>
        </section>

        <section id="discovery-guidance" className="discovery-section discovery-section--guidance" aria-labelledby="guidance-title">
          <div className="discovery-container">
            <div className="discovery-section-heading discovery-section-heading--split">
              <div>
                <p className="discovery-overline">Hoofdstuk 02 · Begeleiding</p>
                <h2 id="guidance-title">Jouw ontwikkeling. Jouw richting.</h2>
              </div>
              <p>Begeleiding begint bij de relatie. Kies een thema en ontdek hoe het kan aansluiten op het dagelijks leven.</p>
            </div>
            <div className="discovery-theme-layout">
              <div className="discovery-theme-list" role="tablist" aria-label="Thema’s van de begeleiding">
                {guidanceThemes.map((theme, index) => (
                  <button key={theme.label} type="button" role="tab" aria-selected={guidanceIndex === index} className={guidanceIndex === index ? "is-selected" : ""} onClick={() => setGuidanceIndex(index)}>
                    <span>{theme.number}</span><strong>{theme.label}</strong><ArrowRight size={17} aria-hidden="true" />
                  </button>
                ))}
              </div>
              <div className="discovery-theme-detail" role="tabpanel">
                <div className="discovery-theme-compass"><Compass size={31} aria-hidden="true" /><span>{selectedGuidance.accent}</span></div>
                <p className="discovery-overline">{selectedGuidance.number} / 04</p>
                <h3>{selectedGuidance.label}</h3>
                <p>{selectedGuidance.text}</p>
              </div>
            </div>
          </div>
        </section>

        <section id="discovery-day" className="discovery-section discovery-section--day" aria-labelledby="day-title">
          <div className="discovery-container discovery-day-grid">
            <div className="discovery-day-visual">
              <div className="discovery-day-orbit" aria-hidden="true"><span /><span /><span /></div>
              <div className="discovery-day-time">{selectedDay.marker}</div>
              <p className="discovery-overline">Een voorbeeld</p>
              <h3>{selectedDay.time}</h3>
              <p>{selectedDay.text}</p>
              <small>Geen dag is hetzelfde. De invulling hangt af van de jongere, de hulpvraag en de afspraken.</small>
            </div>
            <div className="discovery-day-content">
              <p className="discovery-overline">Hoofdstuk 03 · Een dag bij Zorgkompas</p>
              <h2 id="day-title">Ruimte voor jouw ritme.</h2>
              <p>Een dag kan houvast geven, maar geen vast schema is voor iedereen hetzelfde. Klik op een moment om een voorbeeld te bekijken.</p>
              <div className="discovery-day-timeline" role="tablist" aria-label="Voorbeeld van een dagindeling">
                {dayMoments.map((moment, index) => (
                  <button key={moment.time} type="button" role="tab" aria-selected={dayIndex === index} className={dayIndex === index ? "is-selected" : ""} onClick={() => setDayIndex(index)}>
                    <span className="discovery-day-dot" aria-hidden="true" /><span>{moment.time}</span><small>{moment.marker}</small>
                  </button>
                ))}
              </div>
              <ContentNotice>Dit is nadrukkelijk een voorbeeld. De dagindeling en begeleiding worden niet vooraf voor iedere jongere hetzelfde ingevuld.</ContentNotice>
            </div>
          </div>
        </section>

        <section id="discovery-meet" className="discovery-section discovery-section--meet" aria-labelledby="meet-title">
          <div className="discovery-container">
            <div className="discovery-meet-heading">
              <div>
                <p className="discovery-overline">Hoofdstuk 04 · Kennismaken</p>
                <h2 id="meet-title">Welke route past bij jou?</h2>
              </div>
              <p>Een eerste gesprek begint met een vraag. Kies de route die het beste aansluit bij jouw situatie.</p>
            </div>
            <div className="discovery-route-grid">
              <Link href="/voor-ouders" className="discovery-route-card">
                <span className="discovery-route-index">01</span><h3>Ouders en vertegenwoordigers</h3><p>Informatie over begeleiding, wonen en samen voorbereiden op de volgende stap.</p><span className="discovery-route-link">Voor ouders en naasten <ArrowRight size={16} aria-hidden="true" /></span>
              </Link>
              <Link href="/voor-verwijzers" className="discovery-route-card">
                <span className="discovery-route-index">02</span><h3>Gemeenten en verwijzers</h3><p>Bekijk hoe we samenwerken en hoe een eerste verkenning kan starten.</p><span className="discovery-route-link">Voor verwijzers en gemeenten <ArrowRight size={16} aria-hidden="true" /></span>
              </Link>
              <Link href="/voor-jongeren" className="discovery-route-card">
                <span className="discovery-route-index">03</span><h3>Jongeren die informatie zoeken</h3><p>Lees in alle rust over wonen, begeleiding en jouw eigen volgende stap.</p><span className="discovery-route-link">Voor jongeren <ArrowRight size={16} aria-hidden="true" /></span>
              </Link>
            </div>
            <div className="discovery-contact-cta">
              <div><Check size={20} aria-hidden="true" /><span>Je hoeft nog niet alles te weten om contact op te nemen.</span></div>
              <Link href="/contact" className="discovery-button discovery-button--dark">Maak kennis met Zorgkompas <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
          </div>
        </section>

        <section className="discovery-closing" aria-label="Afsluiting">
          <div className="discovery-closing-route" aria-hidden="true" />
          <div className="discovery-container">
            <p className="discovery-overline">Geen vaste route</p>
            <h2>Wel een kompas dat met je meebeweegt.</h2>
            <Link href="/contact" className="discovery-inline-link discovery-inline-link--light">Neem contact op <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

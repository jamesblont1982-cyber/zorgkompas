import React from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { heroImages } from "../../content/hero-images";
import { ResponsiveRail } from "./ResponsiveRail";
import "./AudienceGuide.css";

type AudienceMode = "youth" | "parents";

type GuideLink = {
  title: string;
  text: string;
  href: string;
  label: string;
};

const guideCopy: Record<AudienceMode, {
  overviewLabel: string;
  welcomeEyebrow: string;
  welcomeHeading: string;
  welcomeText: string;
  imageAlt: string;
  focusHeading: string;
  focusIntro: string;
  focusLinks: GuideLink[];
  networkHeading: string;
  networkIntro: string;
  networkPrimaryTitle: string;
  networkPrimaryText: string;
  networkSecondaryTitle: string;
  networkSecondaryText: string;
  practicalHeading: string;
  practicalIntro: string;
  practicalLinks: GuideLink[];
  faqs: { question: string; answer: string }[];
  contactEyebrow: string;
  contactHeading: string;
  contactText: string;
  primaryAction: string;
  secondaryAction: string;
}> = {
  youth: {
    overviewLabel: "Snel naar het onderwerp",
    welcomeEyebrow: "Voor jou",
    welcomeHeading: "Je hoeft het niet alleen uit te zoeken",
    welcomeText:
      "Ben je tussen 12 en 23 jaar en zoek je steun bij wonen, thuis of in het dagelijks leven? Je hoeft nog niet precies te weten wat je nodig hebt. Vertel wat je wilt veranderen; samen kijken we welke volgende stap bij jou past.",
    imageAlt: "Gezamenlijke woonkamer van woonlocatie De Linde",
    focusHeading: "Wonen, begeleiding en jouw doelen",
    focusIntro:
      "Bij Zorgkompas Groep gaat begeleiding over het gewone leven: een veilige plek, duidelijke afspraken en stap voor stap oefenen met wat voor jou belangrijk is.",
    focusLinks: [
      {
        title: "Wonen bij Zorgkompas",
        text: "Je kunt wonen op De Linde in Babberich of De Eik in Arnhem. Er zijn kamers en studio’s en je krijgt begeleiding bij het dagelijks wonen. ’s Nachts is er een slaapdienst.",
        href: "/locaties",
        label: "Bekijk de woonlocaties",
      },
      {
        title: "Een gewone dag",
        text: "School of werk, koken, boodschappen, huishouden, afspraken, vrije tijd en rust kunnen allemaal onderdeel zijn van je dag. Er is geen vast programma dat voor iedereen hetzelfde is.",
        href: "/een-dag-bij-zorgkompas",
        label: "Bekijk een voorbeeld van een dag",
      },
      {
        title: "Jouw persoonlijke doelen",
        text: "Samen met je mentor of persoonlijk begeleider kies je haalbare doelen. Je oefent in kleine stappen en bespreekt regelmatig wat lukt en welke steun nog nodig is.",
        href: "/werkwijze",
        label: "Lees hoe we werken",
      },
    ],
    networkHeading: "Jouw stem en jouw mensen",
    networkIntro:
      "Jij mag vragen stellen, aangeven wat prettig voelt en meebeslissen over je doelen en afspraken.",
    networkPrimaryTitle: "Wie kan met je meedenken?",
    networkPrimaryText:
      "Je mentor of persoonlijk begeleider is je vaste aanspreekpunt. Je kunt ook iemand meenemen die je vertrouwt. Ouders, familie of andere naasten kunnen meedenken als dat bij jou en de situatie past.",
    networkSecondaryTitle: "Privacy en informatie",
    networkSecondaryText:
      "We bespreken met jou welke informatie nodig is en met wie die mag worden gedeeld. Leeftijd, toestemming, gezag of wettelijke vertegenwoordiging en de geldende regels spelen daarbij mee. Betrokken zijn betekent niet automatisch toegang tot al je gegevens.",
    practicalHeading: "Praktisch verder",
    practicalIntro:
      "Lees alleen verder wat nu voor jou belangrijk is. Je kunt ook meteen een vraag stellen; een eerste contact is een verkenning en nog geen formele aanmelding.",
    practicalLinks: [
      {
        title: "Als iets niet goed voelt",
        text: "Je mag vertellen wanneer je ergens ontevreden over bent of je niet gehoord voelt.",
        href: "/klachten",
        label: "Bekijk vragen en klachten",
      },
      {
        title: "Bijna 18 of al volwassen",
        text: "Bespreek op tijd welke ondersteuning en voorbereiding nodig zijn voor de volgende stap.",
        href: "/18-jaar-en-dan",
        label: "Lees over 18 jaar en dan?",
      },
      {
        title: "Iemand onafhankelijk spreken",
        text: "JeugdStem biedt jongeren gratis en onafhankelijke informatie en ondersteuning bij vragen over rechten en klachten.",
        href: "https://jeugdstem.nl/",
        label: "Naar JeugdStem",
      },
    ],
    faqs: [
      {
        question: "Moet ik meteen mijn hele verhaal vertellen?",
        answer:
          "Nee. Vertel bij een eerste contact alleen wat nodig is om je vraag te begrijpen. Deel geen BSN, dossier of medische informatie via gewone e-mail of WhatsApp. Bespreek eerst hoe gevoelige informatie veilig kan worden gedeeld.",
      },
      {
        question: "Wat verandert er als ik 18 jaar word?",
        answer:
          "Jeugdhulp stopt meestal bij 18 jaar. Verlenging tot maximaal 23 jaar kan alleen onder voorwaarden en gaat niet vanzelf. Bespreek op tijd met je begeleider, gemeente of verwijzer wat nodig blijft.",
      },
    ],
    contactEyebrow: "Een vraag stellen",
    contactHeading: "Wil je eerst gewoon overleggen?",
    contactText:
      "Je kunt zelf contact opnemen of iemand vragen om met je mee te doen. We luisteren naar je vraag en bespreken samen wat een passende volgende stap kan zijn.",
    primaryAction: "Stel je vraag",
    secondaryAction: "Zo werkt aanmelden",
  },
  parents: {
    overviewLabel: "Snel naar het onderwerp",
    welcomeEyebrow: "Voor ouders en naasten",
    welcomeHeading: "Samen houden we zicht op wat de jongere nodig heeft",
    welcomeText:
      "U kent de jongere op een eigen en waardevolle manier. Op deze pagina leest u hoe begeleiding, contact en betrokkenheid kunnen worden besproken, zonder vooruit te lopen op afspraken die per situatie verschillen.",
    imageAlt: "Gezamenlijke woonkamer van woonlocatie De Linde",
    focusHeading: "De jongere centraal in wonen en begeleiding",
    focusIntro:
      "Zorgkompas Groep begeleidt jongeren van 12 tot 23 jaar bij wonen, structuur en het dagelijks leven. Samen bespreken we welke ondersteuning en omgeving aansluiten.",
    focusLinks: [
      {
        title: "Wonen of begeleiding in de eigen omgeving",
        text: "Wonen met begeleiding vindt plaats op De Linde in Babberich of De Eik in Arnhem. Ambulante begeleiding kan thuis of in de eigen omgeving plaatsvinden.",
        href: "/zorg-en-begeleiding",
        label: "Vergelijk de begeleiding",
      },
      {
        title: "Dagelijks leven en doelen",
        text: "Begeleiding kan gaan over dagritme, huishouden, koken, boodschappen, geld, school, werk, sociale contacten en persoonlijke ontwikkeling. Doelen worden samen besproken.",
        href: "/een-dag-bij-zorgkompas",
        label: "Bekijk een voorbeeld van een dag",
      },
      {
        title: "Woonlocaties en aanspreekpunt",
        text: "Een mentor of persoonlijk begeleider is het vaste aanspreekpunt. Waar nodig denken andere deskundigen mee. Welke rol u krijgt, bespreken we samen met de jongere.",
        href: "/locaties",
        label: "Bekijk De Linde en De Eik",
      },
    ],
    networkHeading: "Ouders en naasten doen ertoe",
    networkIntro:
      "Uw kennis van de jongere kan helpen bij het begrijpen van de hulpvraag, het kiezen van doelen en het volgen van de ontwikkeling.",
    networkPrimaryTitle: "Betrokkenheid en contact",
    networkPrimaryText:
      "We bespreken wie het aanspreekpunt is, hoe contactmomenten verlopen en op welke manier u kunt meedenken bij doelen en evaluaties. De afspraken sluiten aan op de wensen en positie van de jongere.",
    networkSecondaryTitle: "Privacy en informatie-uitwisseling",
    networkSecondaryText:
      "We bespreken vooraf welke informatie nodig is en met wie die mag worden gedeeld. Leeftijd, gezag of wettelijke vertegenwoordiging, toestemming, wensen van de jongere en geldende privacyregels spelen daarbij mee. Betrokkenheid betekent niet automatisch toegang tot alle gegevens.",
    practicalHeading: "Praktisch verder",
    practicalIntro:
      "Een eerste gesprek is een verkenning. Bespreek samen de hulpvraag, de gewenste ondersteuning en wat vóór een mogelijke start nog moet worden afgestemd.",
    practicalLinks: [
      {
        title: "Eerste contact en aanmelden",
        text: "U kunt eerst een algemene vraag stellen. Een eerste gesprek is geen formele aanmelding en geen toezegging van zorg of een plek.",
        href: "/aanmelden",
        label: "Lees hoe aanmelden werkt",
      },
      {
        title: "Bijna 18 of al volwassen",
        text: "Bespreek tijdig welke ondersteuning nodig blijft en wie helpt om het vervolg voor te bereiden.",
        href: "/18-jaar-en-dan",
        label: "Lees over 18 jaar en dan?",
      },
      {
        title: "Vragen of zorgen",
        text: "Bespreek een vraag eerst met het afgesproken aanspreekpunt. Voor onafhankelijke informatie over rechten en klachten kunt u terecht bij JeugdStem.",
        href: "/klachten",
        label: "Bekijk vragen en klachten",
      },
    ],
    faqs: [
      {
        question: "Hoe blijft u betrokken bij de begeleiding?",
        answer:
          "We maken afspraken over het aanspreekpunt, contactmomenten en informatie die gedeeld mag worden. Uw rol en de wensen van de jongere staan daarbij centraal.",
      },
      {
        question: "Welke informatie helpt bij een kennismaking?",
        answer:
          "Een beeld van wat de jongere zelf wil, wat goed gaat en waar ondersteuning nodig is. Deel alleen informatie die nodig is voor de eerste verkenning; gevoelige gegevens volgen via een afgesproken veilige route.",
      },
    ],
    contactEyebrow: "Een vraag stellen",
    contactHeading: "Wilt u eerst overleggen?",
    contactText:
      "U kunt contact opnemen voor een eerste verkenning. We bespreken welke informatie nodig is en welke vervolgstap passend kan zijn.",
    primaryAction: "Stel uw vraag",
    secondaryAction: "Lees over aanmelden",
  },
};

function ActionLink({ href, children }: { href: string; children: React.ReactNode }) {
  const content = (
    <>
      {children}
      <ArrowUpRight size={17} aria-hidden="true" />
    </>
  );

  return href.startsWith("/") ? (
    <Link href={href} className="zk-audience-link">
      {content}
    </Link>
  ) : (
    <a className="zk-audience-link" href={href} target="_blank" rel="noopener noreferrer">
      {content}
    </a>
  );
}

function Overview({ mode }: { mode: AudienceMode }) {
  const copy = guideCopy[mode];
  const items = [
    { id: "audience-focus", label: mode === "youth" ? "Voor jou" : "De jongere centraal" },
    { id: "audience-network", label: mode === "youth" ? "Jouw mensen" : "Uw betrokkenheid" },
    { id: "audience-way", label: "Zo werken we" },
    { id: "audience-practical", label: "Praktisch" },
    { id: "audience-contact", label: "Contact" },
  ];

  return (
    <nav className="zk-audience-overview" aria-label={copy.overviewLabel}>
      <span>{copy.overviewLabel}</span>
      <div>
        {items.map(item => (
          <a key={item.id} href={`#${item.id}`}>
            {item.label}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        ))}
      </div>
    </nav>
  );
}

function LinkCards({ links }: { links: GuideLink[] }) {
  return (
    <ResponsiveRail className="zk-audience-link-grid" label="Verder lezen over jouw onderwerp">
      {links.map(link => (
        <article className="zk-audience-link-card" key={link.title}>
          <h3>{link.title}</h3>
          <p>{link.text}</p>
          <ActionLink href={link.href}>{link.label}</ActionLink>
        </article>
      ))}
    </ResponsiveRail>
  );
}

export function AudienceGuideContent({ mode }: { mode: AudienceMode }) {
  const copy = guideCopy[mode];
  const isFormal = mode === "parents";
  const welcomeImage = isFormal ? heroImages["/voor-ouders"] : undefined;

  return (
    <div className={`zk-audience-guide zk-audience-guide--${mode}`}>
      <Overview mode={mode} />

      <section className="zk-audience-welcome" id="audience-welcome" aria-labelledby="audience-welcome-heading">
        <div className="zk-audience-welcome-copy">
          <span className="zk-audience-eyebrow">{copy.welcomeEyebrow}</span>
          <h2 id="audience-welcome-heading">{copy.welcomeHeading}</h2>
          <p>{copy.welcomeText}</p>
          <div className="zk-audience-actions">
            <Link href="/contact#contact-vraag" className="button button-teal">
              {copy.primaryAction}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            <Link href="/aanmelden" className="zk-audience-link">
              {copy.secondaryAction}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <figure className="zk-audience-welcome-image">
          {welcomeImage ? (
            <picture>
              <source media="(max-width: 640px)" srcSet={welcomeImage.mobileSrc} />
              <source media="(max-width: 1023px)" srcSet={welcomeImage.tabletSrc} />
              <img
                src={welcomeImage.src}
                alt={welcomeImage.alt}
                width={welcomeImage.width}
                height={welcomeImage.height}
                loading="lazy"
                decoding="async"
                style={{ aspectRatio: "16 / 9", height: "auto" }}
              />
            </picture>
          ) : (
            <img
              src="/images/locations/de-linde/02-woonkamer.webp"
              alt={copy.imageAlt}
              width="1448"
              height="1086"
              loading="lazy"
              decoding="async"
            />
          )}
          <figcaption>
            {isFormal ? "Samen in gesprek, met aandacht voor de jongere." : "Een huiselijke plek om te wonen, te oefenen en tot rust te komen."}
          </figcaption>
        </figure>
      </section>

      <section className="zk-audience-section" id="audience-focus" aria-labelledby="audience-focus-heading">
        <div className="zk-audience-section-head">
          <span className="zk-audience-eyebrow">01 · {isFormal ? "De jongere centraal" : "Voor jou"}</span>
          <h2 id="audience-focus-heading">{copy.focusHeading}</h2>
          <p>{copy.focusIntro}</p>
        </div>
        <LinkCards links={copy.focusLinks} />
      </section>

      <section className="zk-audience-section zk-audience-network" id="audience-network" aria-labelledby="audience-network-heading">
        <div className="zk-audience-section-head">
          <span className="zk-audience-eyebrow">02 · {isFormal ? "Samen betrokken" : "Jouw stem"}</span>
          <h2 id="audience-network-heading">{copy.networkHeading}</h2>
          <p>{copy.networkIntro}</p>
        </div>
        <div className="zk-audience-two-column">
          <article>
            <h3>{copy.networkPrimaryTitle}</h3>
            <p>{copy.networkPrimaryText}</p>
          </article>
          <article>
            <h3>{copy.networkSecondaryTitle}</h3>
            <p>{copy.networkSecondaryText}</p>
          </article>
        </div>
      </section>

      <section className="zk-audience-section" id="audience-way" aria-labelledby="audience-way-heading">
        <div className="zk-audience-section-head">
          <span className="zk-audience-eyebrow">03 · Onze werkwijze</span>
          <h2 id="audience-way-heading">Kleine stappen die bij het dagelijks leven passen</h2>
          <p>
            We sluiten aan bij wat er op dat moment speelt. We maken geen grote beloftes, maar bespreken concreet wat kan helpen en wanneer we samen terugkijken.
          </p>
        </div>
        <ol className="zk-audience-steps">
          <li>
            <span>01</span>
            <h3>Luisteren en afstemmen</h3>
            <p>{isFormal ? "We luisteren naar de jongere en naar de mensen die betrokken zijn. Samen maken we helder wat de vraag is." : "We luisteren naar wat jij belangrijk vindt en maken samen helder waar je mee wilt oefenen."}</p>
          </li>
          <li>
            <span>02</span>
            <h3>Oefenen in het gewone leven</h3>
            <p>{isFormal ? "Doelen komen terug in gewone situaties, zoals dagritme, school, werk, huishouden en contact met anderen." : "Je oefent in gewone situaties, bijvoorbeeld met je dagritme, koken, school, werk, geld of contact met anderen."}</p>
          </li>
          <li>
            <span>03</span>
            <h3>Samen terugkijken</h3>
            <p>{isFormal ? "We bespreken wat lukt, waar steun nodig blijft en welke doelen of afspraken moeten worden aangepast." : "Je vertelt wat goed gaat en wat anders moet. Samen bekijken we welke volgende stap haalbaar is."}</p>
          </li>
        </ol>
        <div className="zk-audience-way-links">
          <ActionLink href="/werkwijze">Lees onze werkwijze</ActionLink>
          <ActionLink href="/ons-team">Bekijk het team en de begeleidingsrollen</ActionLink>
        </div>
      </section>

      <section className="zk-audience-section" id="audience-practical" aria-labelledby="audience-practical-heading">
        <div className="zk-audience-section-head">
          <span className="zk-audience-eyebrow">04 · Goed om te weten</span>
          <h2 id="audience-practical-heading">{copy.practicalHeading}</h2>
          <p>{copy.practicalIntro}</p>
        </div>
        <LinkCards links={copy.practicalLinks} />
        <div className="zk-audience-faq" aria-label="Veelgestelde vragen">
          {copy.faqs.map(item => (
            <details key={item.question}>
              <summary>
                {item.question}
                <span aria-hidden="true">+</span>
              </summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="zk-audience-contact" id="audience-contact" aria-labelledby="audience-contact-heading">
        <div>
          <span className="zk-audience-eyebrow">05 · {copy.contactEyebrow}</span>
          <h2 id="audience-contact-heading">{copy.contactHeading}</h2>
          <p>{copy.contactText}</p>
        </div>
        <div className="zk-audience-contact-actions">
          <Link href="/contact#contact-vraag" className="button button-teal">
            {copy.primaryAction}
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <p className="zk-audience-safety">
            Deel geen BSN, dossier of medische informatie via gewone e-mail of WhatsApp. Bespreek eerst welke informatie nodig is en hoe die veilig kan worden gedeeld.
          </p>
        </div>
      </section>
    </div>
  );
}

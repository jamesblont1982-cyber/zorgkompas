import { babberichEnvironment } from "./babberich";
import { arnhemEnvironment } from "./arnhem";

export const homepageCopy = {
  heading: "Kleinschalige jeugdzorg in Gelderland voor jongeren van 12 tot 23 jaar",
  intro:
    "Kleinschalig wonen in Babberich of Arnhem, of begeleiding thuis en in de wijk voor jongeren van 12 tot 23 jaar. Samen kijken we wat jij nodig hebt voor meer houvast in het dagelijks leven en een volgende stap die bij jou past.",
  offerHeading: "Waar kunnen we bij helpen?",
  offerEyebrow: "Jeugdzorg en begeleiding",
  offerTitleLine1: "De steun die past.",
  offerTitleLine2: "Op de plek die past.",
  offerIntro:
    "Van wonen met begeleiding tot ondersteuning thuis. We kijken naar de jongere, de omgeving en wat er nodig is om verder te komen.",
  audienceEyebrow: "Voor wie",
  audienceHeading: "Voor wie zoekt u informatie?",
  audienceIntro:
    "Kies wat bij uw situatie past en ga direct naar de juiste uitleg.",
  audiencePrivacy: "Geen persoonlijke of medische gegevens nodig.",
  methodHeading: "Zo begeleiden we",
  methodIntro:
    "Met een vast aanspreekpunt, persoonlijke doelen en afspraken met betrokkenen krijgt begeleiding vorm in het dagelijks leven. We oefenen stap voor stap, op een manier die bij de jongere past.",
  jobsHeading: "Werken bij Zorgkompas Groep?",
  jobsIntro: "Ontdek onze mogelijkheden en bekijk de actuele vacatures.",
  contactHeading: "Samen kijken naar wat passend is.",
  contactIntro:
    "Heeft u een vraag, wilt u overleggen of wilt u een jongere aanmelden? We denken graag met u mee.",
};

export const homePhotos = {
  walking: {
    src: "/images/zorgkompas-home-hero-1600.webp",
    small: "/images/zorgkompas-home-hero-768.webp",
    width: 1600,
    height: 800,
    alt: "Een jongere en begeleider in gesprek op de bank in een warme, huiselijke omgeving",
  },
  support: {
    src: "/manus-storage/public/zorgkompas-home-samen-zelfstandiger-1536_36486dec.webp",
    small:
      "/manus-storage/public/zorgkompas-home-samen-zelfstandiger-768_e3677918.webp",
    width: 1536,
    height: 1152,
    alt: "AI-gegenereerd sfeerbeeld: een jongere bereidt lunch aan een keukentafel, met een begeleider naast zich",
  },
};

export const homeOffer = [
  {
    id: "wonen",
    number: "01",
    label: "Wonen met begeleiding",
    title: "24-uursbegeleiding",
    text: "Een eigen plek in een kleinschalige woonomgeving, met vaste begeleiders en een slaapdienst op locatie.",
    points: [
      "Begeleiding dag en nacht dichtbij",
      "Een vaste, herkenbare basis",
    ],
    href: "/24-uursbegeleiding",
    link: "Over 24-uursbegeleiding",
  },
  {
    id: "ambulant",
    number: "02",
    label: "In mijn eigen omgeving",
    title: "Ambulante begeleiding",
    text: "Ondersteuning thuis of in de wijk. Samen werken aan structuur, overzicht en zelfstandigheid in het dagelijks leven.",
    points: [
      "Thuis of in de buurt",
      "Aansluiten bij mijn eigen doelen",
    ],
    href: "/ambulante-begeleiding",
    link: "Over ambulante begeleiding",
  },
  {
    id: "studio",
    number: "03",
    label: "Woonvorm",
    title: "Eigen studio’s",
    text: "Oefenen met zelfstandig wonen in een eigen studio of kamer op onze locaties. Met ruimte voor jezelf en begeleiding wanneer dat nodig is.",
    points: [
      "Eigen ruimte met begeleiding dichtbij",
      "Stap voor stap naar meer eigen regie",
    ],
    href: "/wonen-en-studios",
    link: "Over eigen studio’s",
  },
] as const;

export const homeAudiences = [
  {
    id: "jongeren",
    label: "Jongeren",
    subtitle: "12 tot 23 jaar: wonen & begeleiding",
    href: "/voor-jongeren",
    ariaLabel: "Jongeren — 12 tot 23 jaar: wonen & begeleiding",
  },
  {
    id: "ouders",
    label: "Ouders & naasten",
    subtitle: "ouders, verzorgers, pleegouders & voogden",
    href: "/voor-ouders",
    ariaLabel: "Ouders & naasten — ouders, verzorgers, pleegouders & voogden",
  },
  {
    id: "verwijzers",
    label: "Verwijzers & gemeenten",
    subtitle: "consulenten, GI's & professionals",
    href: "/voor-verwijzers",
    ariaLabel: "Verwijzers & gemeenten — consulenten, GI's & professionals",
  },
] as const;

export const homePrinciples = [
  {
    title: "Vertrouwen en verbinding",
    text: "Een veilige relatie vormt de basis van onze begeleiding.",
  },
  {
    title: "Gentle Teaching",
    text: "We werken vanuit veiligheid, vertrouwen en verbondenheid.",
  },
  {
    title: "Groei en zelfstandigheid",
    text: "We ondersteunen jongeren bij hun persoonlijke ontwikkeling en het zetten van volgende stappen.",
  },
];

export const homeLocationPhotos = {
  "de-linde": babberichEnvironment.photos.village,
  "de-eik": arnhemEnvironment.photos.city,
};

export const homeLocationLogos = {
  "de-linde": {
    src: "/images/locations/de-linde-logo.webp",
    width: 1254,
    height: 1254,
    alt: "Logo van De Linde in Babberich met een lindeboom en twee jongeren in gesprek",
  },
  "de-eik": {
    src: "/images/locations/de-eik-logo.webp",
    width: 1254,
    height: 1254,
    alt: "Logo van De Eik in Arnhem met een eikenboom en een wandelende jongere met rugzak",
  },
} as const;

export const extraHomepageSearchText = [
  ...Object.values(homepageCopy),
  ...homeAudiences.flatMap(item => [item.label, item.subtitle]),
  ...homeOffer.flatMap(item => [
    item.label,
    item.title,
    item.text,
    ...item.points,
  ]),
  ...homePrinciples.flatMap(item => [item.title, item.text]),
].join(" ");

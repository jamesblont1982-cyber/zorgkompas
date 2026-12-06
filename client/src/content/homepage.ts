import { babberichEnvironment } from "./babberich";
import { arnhemEnvironment } from "./arnhem";

export const homepageCopy = {
  heading: "Kleinschalig wonen en begeleiding voor jongeren",
  intro:
    "Bij Zorgkompas Groep bieden we jongeren een veilige woonomgeving en persoonlijke begeleiding. Met aandacht voor vertrouwen, ontwikkeling en zelfstandigheid kijken we samen naar wat iemand nodig heeft.",
  offerHeading: "Waar kunnen we bij helpen?",
  offerEyebrow: "Onze begeleiding",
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
    src: "/manus-storage/public/zorgkompas-home-samen-op-pad-1536_fc4ff125.webp",
    small:
      "/manus-storage/public/zorgkompas-home-samen-op-pad-768_363752e1.webp",
    width: 1536,
    height: 1024,
    alt: "AI-gegenereerd sfeerbeeld: een jongere en begeleider wandelen samen buiten",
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
    label: "In je eigen omgeving",
    title: "Ambulante begeleiding",
    text: "Ondersteuning thuis of in de wijk. Samen werken aan structuur, overzicht en zelfstandigheid in het dagelijks leven.",
    points: [
      "Thuis of in de buurt",
      "Aansluiten bij jouw eigen doelen",
    ],
    href: "/ambulante-begeleiding",
    link: "Over ambulante begeleiding",
  },
  {
    id: "studio",
    number: "03",
    label: "Richting zelfstandigheid",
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
    ariaLabel: "Jongeren — 12 tot 23 jaar: wonen en begeleiding",
  },
  {
    id: "ouders",
    label: "Ouders & naasten",
    subtitle: "ouders, verzorgers, pleegouders & voogden",
    href: "/voor-ouders",
    ariaLabel: "Ouders en naasten — ouders, verzorgers, pleegouders en voogden",
  },
  {
    id: "verwijzers",
    label: "Verwijzers & gemeenten",
    subtitle: "consulenten, GI's & professionals",
    href: "/voor-verwijzers",
    ariaLabel: "Verwijzers en gemeenten — consulenten, GI's en professionals",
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

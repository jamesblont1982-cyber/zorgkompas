import { babberichEnvironment } from "./babberich";
import { arnhemEnvironment } from "./arnhem";

export const homepageCopy = {
  heading: "Kleinschalig wonen en begeleiding voor jongeren",
  intro:
    "Bij Zorgkompas Groep bieden we jongeren een veilige woonomgeving en persoonlijke begeleiding. Met aandacht voor vertrouwen, ontwikkeling en zelfstandigheid kijken we samen naar wat iemand nodig heeft.",
  offerHeading: "Waar kunnen we bij helpen?",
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
    title: "Wonen met begeleiding",
    text: "Persoonlijk en kleinschalig wonen op onze locaties De Linde in Babberich en De Eik in Arnhem.",
    href: "/24-uursbegeleiding",
    link: "Ontdek wonen met begeleiding",
  },
  {
    id: "ambulant",
    title: "Ambulante begeleiding",
    text: "Persoonlijke ondersteuning in de eigen omgeving, gericht op ontwikkeling en zelfstandigheid.",
    href: "/ambulante-begeleiding",
    link: "Ontdek ambulante begeleiding",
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
  ...homeOffer.flatMap(item => [item.title, item.text]),
  ...homePrinciples.flatMap(item => [item.title, item.text]),
].join(" ");

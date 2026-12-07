export type HelpAudience = "jongeren" | "ouders" | "verwijzers";
export type JourneyIcon =
  | "person"
  | "family"
  | "professional"
  | "home"
  | "support"
  | "compass"
  | "contact"
  | "conversation"
  | "agreements"
  | "start";

export const helpAudiences: readonly {
  id: HelpAudience;
  label: string;
  shortLabel: string;
  href: string;
  detailLabel: string;
  icon: JourneyIcon;
}[] = [
  {
    id: "jongeren",
    label: "Jongeren",
    shortLabel: "Voor jongeren",
    href: "/voor-jongeren",
    detailLabel: "Meer informatie voor jongeren",
    icon: "person",
  },
  {
    id: "ouders",
    label: "Ouders & naasten",
    shortLabel: "Voor ouders en verzorgers",
    href: "/voor-ouders",
    detailLabel: "Meer informatie voor ouders en naasten",
    icon: "family",
  },
  {
    id: "verwijzers",
    label: "Verwijzers & gemeenten",
    shortLabel: "Voor verwijzers",
    href: "/voor-verwijzers",
    detailLabel: "Meer informatie voor verwijzers",
    icon: "professional",
  },
];

export const helpOptions = [
  {
    id: "wonen",
    href: "/24-uursbegeleiding",
    icon: "home",
    title: "Ik zoek een woonplek met begeleiding",
    text: "Lees over het wonen, de begeleiding en onze twee locaties.",
  },
  {
    id: "ambulant",
    href: "/ambulante-begeleiding",
    icon: "support",
    title: "Ik zoek ambulante begeleiding",
    text: "Ontdek ondersteuning bij het dagelijks leven in de eigen omgeving.",
  },
  {
    id: "werkwijze",
    href: "/werkwijze",
    icon: "compass",
    title: "Ik wil meer weten over de werkwijze",
    text: "Lees over Gentle Teaching, persoonlijke doelen en samen oefenen.",
  },
  {
    id: "aanmelden",
    href: "/aanmelden",
    icon: "contact",
    title: "Ik wil aanmelden of eerst overleggen",
    text: "Bekijk de eerste stappen en wat vóór een mogelijke start wordt besproken.",
  },
] as const;

export const helpGuide = {
  title: "Voor wie zoekt u informatie?",
  intro: "Kies wat bij uw situatie past en ga direct naar de juiste uitleg.",
  firstStep: "Voor wie zoek je informatie?",
  secondStep: "Wat wil je weten?",
  back: "Andere situatie kiezen",
  privacy: "Geen persoonlijke of medische gegevens nodig.",
  contactLabel: "Liever persoonlijk overleggen?",
  fallback:
    "Zonder JavaScript kun je rechtstreeks de informatie voor jouw situatie openen:",
};

/** Hoofdlijn uit bestaande aanmeldkopij; geen vast protocol of start-/plaatsingsgarantie. */
export const admissionSteps: readonly {
  id: string;
  title: string;
  text: string;
  icon: JourneyIcon;
}[] = [
  {
    id: "eerste-contact",
    title: "Eerste contact",
    text: "Stel een algemene vraag of bespreek een mogelijke aanmelding. Deel nog geen dossier of medische gegevens.",
    icon: "contact",
  },
  {
    id: "kennismaking",
    title: "Kennismaking",
    text: "Bij een mogelijke kennismaking bespreken we de situatie, ondersteuningsvraag en wie betrokken zijn.",
    icon: "conversation",
  },
  {
    id: "mogelijkheden",
    title: "Mogelijkheden bespreken",
    text: "Samen verkennen we of de benodigde begeleiding en eventuele woonplek aansluiten op de hulpvraag.",
    icon: "compass",
  },
  {
    id: "voorbereiding",
    title: "Afspraken en voorbereiding",
    text: "We stemmen vervolgstappen, benodigde informatie en veilige uitwisseling af. Beschikbaarheid, zorgroute en financiering moeten duidelijk zijn.",
    icon: "agreements",
  },
  {
    id: "start",
    title: "Start van de begeleiding",
    text: "Als de begeleiding past, Zorgkompas die kan leveren en de benodigde afspraken bevestigd zijn, kan een start worden afgesproken.",
    icon: "start",
  },
];

export const admissionRoute = {
  title: "Hoe werkt aanmelden bij Zorgkompas?",
  intro:
    "Van een eerste vraag naar een mogelijke start. Dit zijn hoofdlijnen van hoe het contact kan verlopen; de vervolgstappen stemmen we af op jouw situatie.",
  boundary:
    "Een eerste contact, kennismaking of aanmelding is geen toezegging over zorg, vergoeding, een plek of een startdatum.",
  contactLabel: "Neem contact op over een aanmelding",
};

export const journeyLinks = {
  title: "Waar wil je beginnen?",
  text: "Kies via de hulpwijzer welke informatie je zoekt, of bekijk hoe contact opnemen en aanmelden werkt.",
  guideLabel: "Gebruik de hulpwijzer",
  admissionLabel: "Bekijk de aanmeldroute",
};

export const journeyLinkVariants = {
  youth: {
    title: "Waar wil ik beginnen?",
    text: "Kies via de hulpwijzer welke informatie ik zoek, of bekijk hoe ik contact kan opnemen en me kan aanmelden.",
  },
  formal: {
    title: "Waar wilt u beginnen?",
    text: "Kies via de hulpwijzer welke informatie u zoekt, of bekijk hoe u contact opneemt en zich kunt aanmelden.",
  },
} as const;

const guideText = [
  "Hulpwijzer",
  helpGuide.title,
  helpGuide.intro,
  ...helpAudiences.map(role => role.label),
  ...helpOptions.flatMap(option => [option.title, option.text]),
].join(" ");
const routeText = [
  admissionRoute.title,
  admissionRoute.intro,
  ...admissionSteps.flatMap(step => [step.title, step.text]),
  admissionRoute.boundary,
  admissionRoute.contactLabel,
].join(" ");
export const extraJourneySearchText: Record<string, string> = {
  "/": guideText,
  "/aanmelden": routeText,
  "/voor-jongeren": journeyLinks.title + " " + journeyLinks.text,
  "/voor-ouders": journeyLinks.title + " " + journeyLinks.text,
  "/voor-verwijzers": journeyLinks.title + " " + journeyLinks.text,
};

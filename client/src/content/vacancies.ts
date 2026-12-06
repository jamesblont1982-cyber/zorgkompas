export type Vacancy = {
  id: string;
  title: string;
  summary: string;
  previewDescription: string;
  focus: string[];
  profile: string;
  requirement?: string;
};

export const vacancies: Vacancy[] = [
  {
    id: "gedragswetenschapper",
    title: "Gedragswetenschapper",
    summary:
      "Je helpt begeleiders om het gedrag en de ontwikkeling van jongeren te begrijpen en te vertalen naar passende ondersteuning.",
    previewDescription: "Begeleiders adviseren en samen de koers bepalen",
    focus: [
      "Je verkent met de jongere en begeleiders de hulpvraag, mogelijkheden en ondersteuningsbehoeften.",
      "Je denkt mee over begeleidingsplannen, evalueert doelen en adviseert over passende vervolgstappen.",
      "Je adviseert en coacht begeleiders bij vragen over gedrag, contact en dagelijkse ondersteuning.",
      "Je stemt waar passend af met ouders, naasten en betrokken professionals, met aandacht voor de veiligheid van de jongere.",
    ],
    profile:
      "Je analyseert zorgvuldig, bent benaderbaar en vertaalt ingewikkelde vragen naar begrijpelijke, haalbare stappen.",
  },
  {
    // Keep this existing fragment working for bookmarks and previously shared links.
    id: "jeugdwerker-c-skj",
    title: "Jeugdzorgwerker C",
    summary:
      "Je bent een vast aanspreekpunt voor jongeren en verbindt hun dagelijkse begeleiding met de doelen in het begeleidingsplan.",
    previewDescription: "Persoonlijk begeleiden en doelen afstemmen",
    focus: [
      "Je begeleidt jongeren van 12 tot 23 jaar bij persoonlijke doelen, dagritme en dagelijkse vaardigheden.",
      "Je draagt als persoonlijk begeleider bij aan het begeleidingsplan en bespreekt de voortgang met de jongere.",
      "Je stemt afspraken af met collega's en, waar passend, ouders, naasten en andere betrokken professionals.",
      "Je signaleert veranderingen in gedrag of veiligheid, legt observaties vast en bespreekt welke ondersteuning nodig is.",
    ],
    profile:
      "Je maakt gemakkelijk contact, reflecteert op je handelen en blijft duidelijk en respectvol in lastige situaties.",
    requirement: "Een geldige SKJ-registratie.",
  },
  {
    id: "jeugdwerker-d",
    title: "Jeugdzorgwerker D",
    summary:
      "Je biedt jongeren houvast in het dagelijks leven en helpt hen stap voor stap oefenen met zelfstandigheid.",
    previewDescription: "Structuur bieden en zelfstandigheid oefenen",
    focus: [
      "Je ondersteunt jongeren bij dagritme, koken, huishouden en het nakomen van afspraken.",
      "Je voert afgesproken begeleidingsactiviteiten uit en vertaalt doelen, in afstemming met het team, naar haalbare stappen.",
      "Je stimuleert jongeren om zelf keuzes te maken en mee te doen aan school, werk en vrije tijd.",
      "Je observeert hoe het gaat, rapporteert bijzonderheden en bespreekt signalen van spanning of onveiligheid met collega's.",
    ],
    profile:
      "Je bent geduldig, opmerkzaam en praktisch ingesteld. Je biedt structuur met respect voor de eigen regie van de jongere.",
  },
];

export const recruitmentContext =
  "Bij Zorgkompas Groep werken we vanuit vertrouwen, Gentle Teaching en de presentiebenadering. In onze woonbegeleiding en ambulante begeleiding staan de jongere, het dagelijks leven en groei naar zelfstandigheid centraal.";

export const employmentNote =
  "De precieze invulling van de functie, benodigde opleiding en ervaring, uren en arbeidsvoorwaarden bespreken we persoonlijk. Bij Jeugdzorgwerker C is een geldige SKJ-registratie vereist.";

export const stageLevels = ["MBO", "HBO"] as const;
export type StageLevel = (typeof stageLevels)[number];

export const stageDescriptions: Record<StageLevel, string> = {
  MBO: "Onder begeleiding kun je oefenen met contact maken, dagstructuur en gezamenlijke activiteiten. Wat je gaat doen, stemmen we af op je opleiding en leerdoelen.",
  HBO: "Onder begeleiding kun je oefenen met planmatig begeleiden, observaties bespreken en reflecteren op persoonlijke doelen. We stemmen de leeractiviteiten af op je opleiding en leerdoelen.",
};

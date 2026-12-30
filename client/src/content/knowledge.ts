import type { Page } from "./site";
import { knowledgeDirectorySearchText } from "./knowledge-directory";
import { knowledgeArticleDetails } from "./knowledge-articles";

export const knowledgeCheckedOn = "2026-12-05";
export const knowledgeCheckedLabel = "5 december 2026";

export const knowledgeSources = {
  transition: {
    label: "Jeugdhulp na je 18e — Regelhulp / VWS",
    href: "https://www.regelhulp.nl/onderwerpen/zorg-organiseren/van-jeugd-naar-18/vanuit-de-jeugdwet",
  },
  future: {
    label: "Een toekomstplan maken — Regelhulp / VWS",
    href: "https://www.regelhulp.nl/onderwerpen/zorg-organiseren/van-jeugd-naar-18/toekomstplan-jeugd",
  },
  practical: {
    label: "18 jaar: wat moet je regelen? — Rijksoverheid",
    href: "https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/achttien-jaar-worden/18-jaar-regelzaken-op-een-rij",
  },
  digid: {
    label: "DigiD aanvragen en veilig hulp regelen — Rijksoverheid",
    href: "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/digitale-overheid/hoe-vraag-ik-digid-aan",
  },
} as const;

type KnowledgeLink = { label: string; href: string };
export type EighteenSection = {
  id: string;
  title: string;
  shortTitle: string;
  paragraphs: string[];
  nextStep: string;
  link?: KnowledgeLink;
  source?: keyof typeof knowledgeSources;
};

export const eighteenSections: EighteenSection[] = [
  {
    id: "toekomstplan",
    title: "Begin rond je 16e met een toekomstplan",
    shortTitle: "Je toekomstplan",
    paragraphs: [
      "18 worden betekent niet dat je ineens alles alleen moet kunnen. Begin rond je 16e, en in ieder geval ruim vóór je 18e verjaardag, met een toekomstplan. Ben je al ouder? Bespreek dan nu wat nog geregeld moet worden.",
      "Schrijf samen met je begeleider op wat jij wilt, welke steun nodig blijft en wie welke stap oppakt. Spreek met je gemeente of verwijzer af wie het overzicht bewaakt. Kijk regelmatig of het plan nog bij je past.",
    ],
    nextStep:
      "Kies iemand die met je meedenkt en plan samen een eerste gesprek.",
    source: "future",
  },
  {
    id: "wonen-en-dagritme",
    title: "Wonen en een ritme dat bij je past",
    shortTitle: "Wonen & dagritme",
    paragraphs: [
      "Waar wil je wonen, en welke begeleiding heb je daarbij nodig? Bespreek wat al lukt en wat je wilt oefenen: koken, wassen, boodschappen doen of op tijd opstaan. Maak ook ruimte voor rust, vrienden en dingen die je leuk vindt.",
      "Een volgende woonplek en de ondersteuning daar zijn niet vanzelf geregeld. Bespreek tijdig wat passend en beschikbaar is en welke afspraken nodig zijn.",
    ],
    nextStep:
      "Maak een eenvoudige weekplanning en schrijf je vragen over wonen erbij.",
    link: {
      label: "Lees over wonen met begeleiding",
      href: "/24-uursbegeleiding",
    },
  },
  {
    id: "school-en-werk",
    title: "School, werk en je daginvulling",
    shortTitle: "School & werk",
    paragraphs: [
      "Wil je doorgaan met school, een opleiding kiezen, werken of eerst een andere passende daginvulling vinden? Bespreek wat je wilt leren en wat haalbaar is. Je hoeft je hele toekomst nog niet te kennen.",
      "Kijk met school, je begeleider of een andere betrokkene welke steun nodig is. Denk aan een vast aanspreekpunt, reizen naar school of werk en het plannen van afspraken.",
    ],
    nextStep:
      "Schrijf één doel op voor de komende maanden en wie je daarbij kan helpen.",
  },
  {
    id: "geld-en-post",
    title: "Overzicht over geld en post",
    shortTitle: "Geld & post",
    paragraphs: [
      "Zet je inkomsten en vaste uitgaven op een rij. Denk aan wonen, je telefoon, vervoer en je zorgverzekering. Spreek af wanneer je post en digitale berichten bekijkt, zodat rekeningen en afspraken niet blijven liggen.",
      "Laat bij vragen controleren welke regelingen bij jouw situatie passen. Zorgtoeslag of andere ondersteuning krijg je niet in elke situatie automatisch. Vraag op tijd hulp als betalen of overzicht houden moeilijk wordt.",
    ],
    nextStep:
      "Maak een lijstje van je vaste uitgaven; je hoeft hier geen bedragen of gegevens in te vullen.",
    source: "practical",
  },
  {
    id: "zorgverzekering",
    title: "Controleer je zorgverzekering",
    shortTitle: "Zorgverzekering",
    paragraphs: [
      "Rond je 18e moet je je eigen zorgverzekering regelen. Kijk vóór je verjaardag met je verzekeraar hoe je verzekerd bent en wat je moet aanpassen. Bespreek ook welke premie en andere zorgkosten voor jou kunnen gelden.",
      "Controleer via de officiële overheidsinformatie of je zorgtoeslag kunt aanvragen en welke voorwaarden gelden. De afspraken over je zorgverzekering en de financiering van je begeleiding zijn niet hetzelfde.",
    ],
    nextStep:
      "Plan een moment om je verzekering te controleren met iemand die je vertrouwt.",
    source: "practical",
  },
  {
    id: "digid",
    title: "Je eigen DigiD en digitale zaken",
    shortTitle: "DigiD",
    paragraphs: [
      "Met DigiD regel je online zaken met de overheid. Heb je nog geen DigiD? Bekijk op de officiële website hoe je die aanvraagt. Controleer ook of je kunt inloggen en weet waar belangrijke berichten binnenkomen.",
      "Houd je inloggegevens voor jezelf. Iemand kan naast je zitten om uitleg te geven. Moet iemand namens jou zaken regelen? Kijk dan of DigiD Machtigen voor die organisatie mogelijk is, in plaats van je DigiD af te geven.",
    ],
    nextStep:
      "Vraag hulp bij het begrijpen van een stap, niet door je wachtwoord te delen.",
    source: "digid",
  },
  {
    id: "ondersteuning-na-18",
    title: "Welke ondersteuning kan doorgaan?",
    shortTitle: "Ondersteuning na 18",
    paragraphs: [
      "Jeugdhulp vanuit de Jeugdwet stopt meestal bij 18 jaar. Afhankelijk van jouw situatie kan ondersteuning daarna via de gemeente (Wet maatschappelijke ondersteuning, Wmo), je zorgverzekering (Zorgverzekeringswet, Zvw) of de Wet langdurige zorg (Wlz) lopen.",
      "Verlengde jeugdhulp is alleen onder voorwaarden mogelijk tot maximaal 23 jaar. Dat gebeurt niet automatisch; de gemeente beslist over verlengde jeugdhulp. De doelgroep van Zorgkompas is 12 tot 23 jaar, maar dat betekent niet dat iedereen tot 23 jaar jeugdhulp krijgt.",
      "Bespreek ruim vóór je verjaardag met je begeleider, gemeente of verwijzer welke ondersteuning nodig blijft, welke aanvraag of beoordeling nodig is en wie het vervolg regelt. Vraag de gemeente ook naar onafhankelijke cliëntondersteuning. Een gesprek of deze pagina geeft geen recht op een plek, zorg of vergoeding.",
    ],
    nextStep:
      "Vraag: wie regelt het vervolg, wat moet ik doen en wanneer bespreken we de voortgang?",
    source: "transition",
  },
  {
    id: "eigen-keuzes",
    title: "Jouw keuzes en jouw stem",
    shortTitle: "Je eigen keuzes",
    paragraphs: [
      "Vertel wat jij belangrijk vindt en wat je anders wilt. Vraag om uitleg in gewone woorden voordat je afspraken maakt. Je mag iemand meenemen die je vertrouwt en aangeven welke ondersteuning je nodig hebt om mee te beslissen.",
      "Bespreek wie bij gesprekken aansluit en welke informatie gedeeld mag worden. Toestemming, privacy en eventuele wettelijke vertegenwoordiging hangen af van je situatie. Laat de betrokken professional uitleggen wat voor jou geldt.",
    ],
    nextStep: "Schrijf je vragen op, ook als je het ergens niet mee eens bent.",
    link: { label: "Meer informatie voor jongeren", href: "/voor-jongeren" },
  },
  {
    id: "ouders-en-naasten",
    title: "Ouders en naasten kunnen meedenken",
    shortTitle: "Ouders & naasten",
    paragraphs: [
      "Je hoeft het niet alleen te doen. Bespreek wie jij graag naast je hebt: een ouder, vriend, familielid of andere vertrouwde persoon. Maak duidelijk wat diegene kan doen en wat je zelf wilt oefenen.",
      "Spreek samen af hoe contact en het delen van informatie verlopen. Ouders en naasten hebben niet automatisch toegang tot al je gegevens. Leeftijd, toestemming, wettelijke regels en eventuele vertegenwoordiging spelen daarbij mee.",
    ],
    nextStep:
      "Maak een klein lijstje van mensen bij wie je terechtkunt en bespreek hun rol.",
    link: { label: "Informatie voor ouders en naasten", href: "/voor-ouders" },
  },
];

export type KnowledgeArticle = {
  id: string;
  title: string;
  description: string;
  href: string;
};

/** Artikelingangen naar echte pagina's, geen afzonderlijke lege artikelroutes. */
const coreKnowledgeArticles: KnowledgeArticle[] = [
  {
    id: "dag",
    title: "Een dag bij Zorgkompas",
    description:
      "Van opstaan tot de avond: illustratieve voorbeelden van kleine oefenstappen in het dagelijks leven, geen vast dagprogramma.",
    href: "/een-dag-bij-zorgkompas",
  },
  {
    id: "team",
    title: "Ons team, deskundigheid en kwaliteitsafspraken",
    description:
      "Wie denkt met je mee, welke deskundigheid is betrokken en hoe maak je afspraken over veilige begeleiding?",
    href: "/ons-team",
  },
  {
    id: "achttien",
    title: "18 jaar, en dan?",
    description:
      "Van toekomstplan tot DigiD: wat kun je samen voorbereiden voor je volgende stap?",
    href: "/18-jaar-en-dan",
  },
  {
    id: "zelfstandigheid",
    title: "Zelfstandigheid oefenen met ambulante begeleiding",
    description:
      "Oefenen met plannen, geld en dagelijkse taken met begeleiding in je eigen omgeving.",
    href: "/ambulante-begeleiding",
  },
  {
    id: "wonen",
    title: "Wonen met 24-uursbegeleiding",
    description:
      "Lees over het dagelijks leven, de woonplekken en de begeleiding die dichtbij is.",
    href: "/24-uursbegeleiding",
  },
  {
    id: "werkwijze",
    title: "Gentle Teaching en presentie",
    description:
      "Waarom een betrouwbare relatie, aandacht en aansluiten bij jouw leven de basis vormen.",
    href: "/werkwijze",
  },
  {
    id: "ouders",
    title: "Samen met ouders en naasten",
    description:
      "Over kennismaken, betrokken blijven, privacy en afspraken over de begeleiding.",
    href: "/voor-ouders",
  },
  {
    id: "verwijzers",
    title: "Afstemmen met verwijzers",
    description:
      "Over de hulpvraag, samenwerking, een passende route en wat vóór de start duidelijk moet zijn.",
    href: "/voor-verwijzers",
  },
  {
    id: "rechten",
    title: "Jouw rechten en inspraak",
    description:
      "Lees hoe je kunt meepraten, vragen kunt stellen en ondersteuning kunt vragen die bij jou past.",
    href: "/voor-jongeren",
  },
  {
    id: "privacy",
    title: "Privacy en veilig contact",
    description:
      "Lees welke informatie je deelt, hoe persoonsgegevens worden gebruikt en hoe je veilig contact opneemt.",
    href: "/privacy",
  },
  {
    id: "klachten",
    title: "Klachten en onafhankelijke steun",
    description:
      "Bekijk wat je kunt doen als je zorgen hebt of niet tevreden bent over begeleiding.",
    href: "/klachten",
  },
];

export const knowledgeArticles: KnowledgeArticle[] = [
  ...coreKnowledgeArticles,
  ...knowledgeArticleDetails.map(article => ({
    id: article.id,
    title: article.title,
    description: article.description,
    href: article.href,
  })),
];

export const knowledgeSections = [
  {
    id: "volgende-stap",
    title: "Jouw volgende stap",
    description: "Vooruitkijken en oefenen met zelfstandigheid.",
    articleIds: ["achttien", "zelfstandigheid", "begeleiding-18-tot-23-jaar"],
  },
  {
    id: "wonen-en-begeleiding",
    title: "Wonen en begeleiding begrijpen",
    description: "Wat begeleiding inhoudt en hoe we werken.",
    articleIds: [
      "wonen",
      "dag",
      "werkwijze",
      "begeleid-wonen-jongeren",
      "wanneer-begeleiding-jongere",
    ],
  },
  {
    id: "samen-rondom-jou",
    title: "Samen rondom de jongere",
    description: "Informatie voor naasten en professionals.",
    articleIds: ["ouders", "team", "verwijzers", "aanmelding-jeugdzorg"],
  },
  {
    id: "rechten-en-privacy",
    title: "Rechten en privacy",
    description: "Inspraak, veilig contact en omgaan met persoonsgegevens.",
    articleIds: ["rechten", "privacy", "wat-is-jeugdzorg", "jeugdhulp-of-jeugdzorg"],
  },
  {
    id: "klachten-en-kwaliteit",
    title: "Klachten en ondersteuning",
    description: "Wat je kunt doen bij zorgen, klachten en onafhankelijke ondersteuning.",
    articleIds: ["klachten"],
  },
];

export const knowledgeLabels = {
  stepsEyebrow: "Stap voor stap naar 18+",
  contents: "Op deze pagina",
  contentsIntro:
    "Kies wat nu voor jou belangrijk is. Je hoeft niet alles tegelijk te regelen.",
  nextStep: "Een kleine volgende stap",
  source: "Officiële uitleg",
  checked: "Bronnen gecontroleerd op",
  boundary:
    "Dit is algemene informatie, geen persoonlijk juridisch of zorgadvies. Regels en jouw situatie kunnen veranderen. Bespreek jouw vragen tijdig met je gemeente, verwijzer of begeleider. Je hoeft op deze pagina geen persoonlijke informatie in te vullen.",
  hubIntro:
    "Hier vind je uitleg bij vragen over wonen, begeleiding en opgroeien. De links brengen je direct naar de bijbehorende informatie op deze website.",
  search: "Zoek op de website",
  downloads: "Documenten en downloads",
  downloadIntro: "Praktische informatie om rustig door te lezen of te bewaren.",
  documentsFallback:
    "Zoek je een specifiek document? Vraag ons welke informatie bij jouw vraag hoort.",
  documentsContact: "Vraag naar een document",
  backToHub: "Terug naar het Kennisplein",
} as const;

const knowledgeArticlePages: Record<string, Page> = Object.fromEntries(
  knowledgeArticleDetails.map(article => [
    article.href,
    {
      title: `${article.seoTitle} | Zorgkompas Groep`,
      description: article.description,
      keywords: article.keywords,
      eyebrow: article.category,
      heading: article.h1,
      intro: article.intro,
      topicsTitle: "Op deze pagina",
      topics: article.sections.map(section => ({
        title: section.title,
        text: section.paragraphs[0] || "Lees meer over dit onderwerp.",
        href: `${article.href}#${section.id}`,
        label: section.title,
      })),
      faq: article.faq,
      sources: article.sources,
    },
  ])
);

export const knowledgePages: Record<string, Page> = {
  "/18-jaar-en-dan": {
    title: "18 jaar, en dan? Voorbereiden op 18+ | Zorgkompas Groep",
    description:
      "Bereid je stap naar 18+ voor. Over je toekomstplan, wonen, school, werk, geld, DigiD, zorgverzekering en passende ondersteuning na je 18e.",
    eyebrow: "18 jaar, en dan?",
    heading: "Jouw volgende stap. Niet alles alleen.",
    intro:
      "Er verandert veel als je 18 wordt. Kijk samen vooruit: wat wil jij, wat moet je regelen en wie kan je helpen? Begin op tijd, stap voor stap.",
    paragraphs: [knowledgeLabels.boundary],
    topics: eighteenSections.map(section => ({
      title: section.title,
      text: [...section.paragraphs, section.nextStep].join(" "),
      href: `/18-jaar-en-dan#${section.id}`,
      label: section.shortTitle,
    })),
    sources: Object.values(knowledgeSources),
  },
  "/kennisplein": {
    title: "Kennisplein | Jeugdzorg, opvoeding en ondersteuning – Zorgkompas Groep",
    description:
      "Betrouwbare informatie en hulporganisaties over jeugdzorg, opvoeding, mentale gezondheid, veiligheid en welzijn bij Zorgkompas Groep.",
    eyebrow: "Kennisplein",
    heading: "Kennis delen. Samen sterker.",
    intro:
      "Een verzameling betrouwbare informatiebronnen, organisaties en hulpmiddelen rondom jeugdzorg, opvoeding, ontwikkeling en welzijn.",
    paragraphs: [knowledgeLabels.hubIntro],
    topics: knowledgeArticles.map(article => ({
      title: article.title,
      text: article.description,
      href: article.href,
      label: article.title,
    })),
  },
  ...knowledgeArticlePages,
};

/** Aanvulling voor de gedeelde lokale zoekindex; bevat ook alle UI-redactietekst. */
export const extraKnowledgeSearchText: Record<string, string> = {
  "/18-jaar-en-dan": [
    knowledgeLabels.stepsEyebrow,
    knowledgeLabels.contents,
    knowledgeLabels.contentsIntro,
    knowledgeLabels.nextStep,
    knowledgeLabels.source,
    knowledgeLabels.checked,
    knowledgeLabels.boundary,
    knowledgeLabels.backToHub,
    knowledgeCheckedLabel,
    ...eighteenSections.flatMap(section => [
      section.title,
      section.shortTitle,
      ...section.paragraphs,
      section.nextStep,
      section.link?.label || "",
    ]),
    ...Object.values(knowledgeSources).map(source => source.label),
  ].join(" "),
  "/kennisplein": [
    knowledgeLabels.hubIntro,
    knowledgeLabels.search,
    knowledgeLabels.downloads,
    knowledgeLabels.downloadIntro,
    knowledgeLabels.documentsFallback,
    knowledgeLabels.documentsContact,
    ...knowledgeSections.flatMap(section => [
      section.title,
      section.description,
    ]),
    ...knowledgeArticles.flatMap(article => [
      article.title,
      article.description,
    ]),
    knowledgeDirectorySearchText,
  ].join(" "),
  ...Object.fromEntries(
    knowledgeArticleDetails.map(article => [
      article.href,
      [
        article.title,
        article.description,
        article.category,
        ...article.keywords,
        article.intro,
        ...article.sections.flatMap(section => [
          section.title,
          ...section.paragraphs,
          ...(section.bullets ?? []),
        ]),
        ...article.faq.flatMap(item => [item.question, item.answer]),
      ].join(" "),
    ])
  ),
};

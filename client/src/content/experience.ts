import type { Page } from "./site";
import { teamRegistrations, teamRoles, teamRolesContent } from "./team";

export type ExperienceLink = { href: string; label: string };

export type DayMoment = {
  id: string;
  period: string;
  title: string;
  situation: string;
  practice: string;
  ownChoice: string;
};

/** Redactionele voorbeelden, geen rooster, cliëntverhaal of zorgtoezegging. */
export const dayMoments: readonly DayMoment[] = [
  {
    id: "dag-ochtend",
    period: "De ochtend",
    title: "Opstaan, ontbijten en overzicht krijgen",
    situation:
      "Je wilt op tijd de deur uit, maar je tas is nog niet klaar en je hebt weinig zin om op te staan. Persoonlijke verzorging, ontbijten en bedenken wat je nodig hebt kunnen dan veel tegelijk zijn.",
    practice:
      "Een mogelijke oefenstap is samen een kort lijstje maken: aankleden, tandenpoetsen, iets eten en je spullen controleren. Misschien helpt het om je tas de avond ervoor klaar te zetten of zelf een herinnering in je telefoon te zetten.",
    ownChoice:
      "Je bespreekt welke volgorde jou helpt, wat je al zelf doet en bij welke stap je steun wilt. Het doel is niet dat iemand alles overneemt, maar dat jij ontdekt wat voor jou werkt.",
  },
  {
    id: "dag-daginvulling",
    period: "Op pad of aan de slag",
    title: "School, opleiding, werk of een passende daginvulling",
    situation:
      "Je hebt een afspraak op school, wilt naar je werk of zoekt nog een daginvulling die bij je past. De reis, een nieuwe omgeving of een bericht aan je docent kan een drempel zijn.",
    practice:
      "Je kunt bijvoorbeeld de route bekijken, oefenen met een bericht over een gemiste afspraak of opschrijven welke vraag je bij je opleiding wilt stellen. Als je daginvulling nog niet duidelijk is, kan eerst onderzoeken wat haalbaar is een stap zijn.",
    ownChoice:
      "Jouw interesses en wat je aankunt zijn het vertrekpunt. Je spreekt af wat je zelf probeert en wie mag meedenken. School, opleiding, werk en daginvulling verschillen per jongere; er is geen vast programma voor iedereen.",
  },
  {
    id: "dag-thuiskomen",
    period: "Weer thuis",
    title: "Landen na een drukke of lastige dag",
    situation:
      "Je komt thuis met een vol hoofd. Iets op school ging anders dan je hoopte, of je bent moe van alle contacten. Meteen praten of aan een taak beginnen voelt misschien te veel.",
    practice:
      "Een mogelijke stap is aangeven dat je eerst rust nodig hebt. Daarna kun je met je begeleider terugkijken: wat gebeurde er, wat voelde je en wat zou een volgende keer helpen? Een korte wandeling of een rustig moment kan ook een onderwerp zijn om te bespreken.",
    ownChoice:
      "Je mag zeggen wat prettig is: even alleen zijn, samen iets doen of later praten. Vanuit Gentle Teaching en presentie zoeken we respectvol naar contact en steun, ook als iets niet lukt.",
  },
  {
    id: "dag-praktische-zaken",
    period: "Het gewone leven",
    title: "Boodschappen, geld, koken en je woonruimte",
    situation:
      "Je wilt iets koken, maar weet niet wat er nog in huis is of wat je kunt uitgeven. Ondertussen ligt er was en moet je kamer worden opgeruimd. Waar begin je?",
    practice:
      "Je kunt één maaltijd kiezen, een boodschappenlijst en een klein budget maken, prijzen vergelijken of één onderdeel van het koken oefenen. Voor het huishouden kan één afgebakende taak helpen, zoals de was sorteren of je werkblad schoonmaken.",
    ownChoice:
      "Je denkt mee over wat je eet en welke vaardigheid je wilt leren. Je spreekt af wat je zelf doet en waarbij iemand naast je staat. Kleine stappen kunnen later worden uitgebreid; alles tegelijk kunnen is geen uitgangspunt.",
  },
  {
    id: "dag-avond",
    period: "Vrije tijd en de avond",
    title: "Contact houden én rekening houden met elkaar",
    situation:
      "Je wilt afspreken met een vriend, ontspannen met een hobby of even niets doen. Tegelijk zijn er afspraken over bezoek, gezamenlijke ruimtes en verantwoordelijkheden die je nog wilt afronden.",
    practice:
      "Een mogelijke oefenstap is je plannen bespreken, een afspraak bevestigen of aangeven waar je grens ligt. Je kunt ook vooruitkijken naar morgen: welke spullen leg je klaar en welke taak wil je nog afronden?",
    ownChoice:
      "Er is ruimte om te bespreken wat jij fijn vindt en hoe dat samengaat met de afspraken en anderen in huis. Bezoek en eventueel in het weekend naar huis gaan worden in overleg afgesproken, passend bij jouw situatie en eigen zorgplan.",
  },
];

export const dayContent = {
  opening: {
    eyebrow: "Het dagelijks leven van dichtbij",
    title: "Geen rooster, wel herkenbare momenten",
    paragraphs: [
      "Een gewone dag bestaat uit kleine keuzes: opstaan, ergens naartoe gaan, thuiskomen en voor jezelf zorgen. Bij Zorgkompas kunnen juist die momenten aanleiding zijn om samen iets te oefenen.",
      "De voorbeelden hieronder zijn illustratief. Ze beschrijven geen echte jongere, feitelijk dagrooster of vast zorgprogramma. Wat je doet en welke begeleiding je krijgt, hangt af van jouw doelen, situatie en de afspraken in je persoonlijke begeleidingsplan.",
    ],
    noteTitle: "Jouw dag hoeft hier niet op te lijken",
    note: "Wij begeleiden jongeren van 12 tot 23 jaar bij wonen en in hun eigen omgeving. Deze pagina neemt het wonen als vertrekpunt. Ook bij ambulante begeleiding kunnen dagelijkse vaardigheden een doel zijn; de ondersteuning en contactmomenten spreek je apart af.",
    link: {
      href: "/ambulante-begeleiding",
      label: "Lees over begeleiding in je eigen omgeving",
    },
  },
  momentsTitle: "Zo kan oefenen eruitzien",
  momentsIntro:
    "Een situatie, een mogelijke kleine stap en ruimte voor jouw eigen keuzes. Niet alles hoeft op één dag, en niet ieder voorbeeld hoeft bij jou te passen.",
  labels: {
    situation: "Een herkenbare situatie",
    practice: "Een mogelijke oefenstap",
    ownChoice: "Jouw eigen regie",
  },
  night: {
    eyebrow: "Goed om vooraf te weten",
    title: "De nacht: een slaapdienst",
    paragraphs: [
      "Bij het wonen met 24-uursbegeleiding is ’s nachts een slaapdienst aanwezig. Dat is geen wakkere nachtdienst. Overdag ondersteunen begeleiders bij het dagelijks leven en persoonlijke doelen.",
      "Bespreek vóór de start hoe je ’s nachts hulp vraagt, wat je kunt verwachten en of de ondersteuning aansluit op wat je nodig hebt. Ook afspraken over rust en slapen horen bij die afstemming. Deze pagina beschrijft geen vaste bedtijd of bereikbaarheidsgarantie.",
    ],
    link: {
      href: "/24-uursbegeleiding",
      label: "Wat houdt wonen met 24-uursbegeleiding in?",
    },
  },
  agreements: {
    title: "Van een dagelijks moment naar jouw persoonlijke doel",
    paragraphs: [
      "Met je mentor of persoonlijk begeleider bespreek je wat je wilt leren en welke hulp daarbij past. Diegene is je vaste aanspreekpunt. Een doel kan heel concreet zijn, zoals zelf een afspraak voorbereiden of een maaltijd plannen.",
      "Bij een evaluatie kijk je samen wat al lukt, waar steun nodig blijft en wat je wilt aanpassen. Ouders, naasten en andere betrokkenen kunnen meedenken waar dat passend en toegestaan is. Zo blijft je plan aansluiten op jouw leven, in plaats van andersom.",
    ],
    questionsTitle: "Vragen om mee te nemen",
    questions: [
      "Wat wil ik zelf oefenen, en wat gaat al goed?",
      "Welke steun helpt mij op een moeilijk moment?",
      "Welke afspraken maken we over school, werk, rust, bezoek en het weekend?",
      "Wie is mijn aanspreekpunt en wanneer kijken we samen naar mijn doelen?",
    ],
    link: {
      href: "/werkwijze",
      label: "Hoe we doelen en begeleiding afstemmen",
    },
  },
  related: {
    title: "Verder kennismaken",
    links: [
      { href: "/ons-team", label: "Ons team en jouw vaste aanspreekpunt" },
      { href: "/locaties/de-linde", label: "De Linde in Babberich" },
      { href: "/locaties/de-eik", label: "De Eik in Arnhem" },
      {
        href: "/contact",
        label: "Bespreek jouw vragen over het dagelijks leven",
      },
    ] satisfies ExperienceLink[],
  },
};

export type TeamSection = { title: string; paragraphs: readonly string[] };

export const teamCooperation: readonly TeamSection[] = [
  {
    title: "Jij en je vaste aanspreekpunt",
    paragraphs: [
      "Je hebt een mentor of persoonlijk begeleider als vast aanspreekpunt. Met diegene bespreek je je vragen, persoonlijke doelen en afspraken over de begeleiding. Je hoeft niet precies te weten wat je wilt zeggen: ook uitleg vragen of vertellen wat niet prettig voelt hoort daarbij.",
      "Vraag bij de kennismaking wie dat aanspreekpunt wordt, hoe je contact opneemt en bij wie je terechtkunt als diegene niet beschikbaar is. Een vast aanspreekpunt betekent niet dat dezelfde persoon op ieder moment aanwezig is.",
    ],
  },
  {
    title: "Ouders en naasten",
    paragraphs: [
      "Ouders, verzorgers en andere vertrouwde mensen kunnen helpen begrijpen wat een jongere nodig heeft. Bespreek wie de jongere graag betrekt, wat diegene kan bijdragen en welke afspraken nodig zijn over contact, bezoek of het weekend.",
      "Betrokkenheid en het delen van informatie worden afgestemd op de situatie. Leeftijd, wensen, gezag of wettelijke vertegenwoordiging, toestemming en privacyregels spelen mee. Ouders en naasten hebben niet automatisch toegang tot alle gegevens.",
    ],
  },
  {
    title: "School, werk en betrokken professionals",
    paragraphs: [
      "De begeleiding staat niet los van het leven buiten de woonplek of thuis. School, opleiding, werk, de gemeente of andere betrokken professionals kunnen een rol hebben bij een doel of vervolgstap.",
      "Bespreek wie al betrokken is, wie overlegt en welke informatie nodig is. Leg ook vast wie een afgesproken actie oppakt. Het noemen van deze partijen betekent niet dat er met elke school of organisatie een vaste samenwerking bestaat.",
    ],
  },
  {
    title: "Afstemming tussen begeleiders",
    paragraphs: [
      "Vaste begeleiding, persoonlijke doelen en duidelijke afspraken geven richting aan de samenwerking. Met Gentle Teaching en de presentiebenadering als uitgangspunt kijken we naar de jongere en diens dagelijks leven, niet alleen naar een taak die nog moet gebeuren.",
      "Vraag hoe afspraken binnen de begeleiding worden afgestemd en hoe een verandering in je situatie wordt besproken. Zo maak je concreet wat voor jou belangrijk is: bijvoorbeeld eerst rust na school, hulp bij plannen of een afspraak over contact met thuis.",
    ],
  },
];

export const teamExpertiseQuestions: readonly TeamSection[] = [
  {
    title: "Welke ervaring past bij mijn begeleidingsvraag?",
    paragraphs: [
      "Vraag welke relevante ervaring en opleiding de betrokken begeleiders hebben en hoe die aansluiten bij jouw doelen. Denk aan ondersteuning bij dagelijks leven, samenwerken met het netwerk of leren omgaan met verantwoordelijkheden.",
    ],
  },
  {
    title: "Welke registraties zijn van toepassing?",
    paragraphs: [
      "Een beroepsregistratie is persoonsgebonden. Vraag voor welke betrokken professional een registratie relevant is en welke actuele informatie daarover beschikbaar is. Een registratie van één persoon zegt niet dat ieder teamlid dezelfde registratie heeft; deze pagina doet geen keurmerkclaim.",
    ],
  },
  {
    title: "Hoe blijft deskundigheid op peil?",
    paragraphs: [
      "Vraag hoe begeleiders hun kennis bijhouden, van praktijksituaties leren en feedback bespreken. Laat uitleggen welke scholing of deskundigheidsbevordering voor de mensen rond jouw begeleiding daadwerkelijk van toepassing is.",
    ],
  },
  {
    title: "Wat als andere deskundigheid nodig is?",
    paragraphs: [
      "Bespreek welke ondersteuning Zorgkompas kan bieden en welke vragen daarbuiten vallen. Vraag hoe met jou en betrokken professionals wordt afgestemd als meer of andere deskundigheid nodig is. Begeleiding bij het dagelijks leven is niet hetzelfde als specialistische behandeling; deze pagina belooft geen behandelaanbod.",
    ],
  },
];

/**
 * Alleen invullen met door Zorgkompas bevestigde gegevens en goedgekeurde
 * persoonlijke introducties/foto's. Geen stockpersonen of voorbeeldprofielen.
 */
export type TeamIntroduction = {
  id: string;
  name: string;
  role: string;
  introduction: string;
  photo?: { src: string; alt: string; width: number; height: number };
  confirmedExpertise?: readonly string[];
};

export const teamIntroductions: readonly TeamIntroduction[] = [];

export const teamContent = {
  opening: {
    eyebrow: "Mensen en samenwerking",
    title: "Weten bij wie je terechtkunt",
    paragraphs: [
      "Voor een jongere maakt het verschil wie luistert, afspraken uitlegt en meedenkt als iets lastig is. Zorgkompas begeleidt jongeren van 12 tot 23 jaar bij wonen en in hun eigen omgeving. Een mentor of persoonlijk begeleider is het vaste aanspreekpunt.",
      "Maak kennis met de vijf functies binnen ons team, waaronder onze GZ-psycholoog met BIG-registratie en SKJ-geregistreerde medewerkers. Samen stemmen we de begeleiding af vanuit Gentle Teaching en presentie, met persoonlijke doelen, evaluaties en aandacht voor het netwerk.",
    ],
    introductionsNote:
      "Je ziet hier onze functies, zonder namen of medewerkerfoto’s. Persoonlijke introducties kunnen later worden toegevoegd.",
    link: {
      href: "/werkwijze",
      label: "Lees over Gentle Teaching en presentie",
    },
  },
  cooperationTitle: "Samenwerken rondom de jongere",
  cooperationIntro:
    "Niet iedereen heeft dezelfde rol. Maak samen duidelijk wie meedenkt, wie welke afspraak oppakt en wat de jongere zelf wil doen.",
  agreements: {
    title: "Maak de samenwerking concreet",
    intro:
      "Deze gesprekspunten helpen bij een kennismaking, bij de start en als er iets verandert. De afspraken worden per jongere afgestemd; er is geen standaard contact- of evaluatierooster.",
    items: [
      {
        title: "Contact en bereikbaarheid",
        text: "Wie is het vaste aanspreekpunt? Hoe stel je een dagelijkse vraag, wie neemt over bij afwezigheid en welke bereikbaarheids- en spoedafspraken gelden? Gebruik algemene e-mail of WhatsApp niet voor een spoedvraag.",
      },
      {
        title: "Doelen en evaluaties",
        text: "Wat wil de jongere leren, welke ondersteuning past en wanneer bespreken jullie of dat helpt? Spreek af wie bij een evaluatie aansluit en hoe nieuwe afspraken worden vastgelegd. Ook tussendoor mag de jongere aangeven dat iets anders nodig is.",
      },
      {
        title: "Informatie en betrokkenheid",
        text: "Wie krijgt welke informatie en waarom? Laat uitleggen wat in jouw situatie geldt voor toestemming, privacy en eventuele vertegenwoordiging. Spreek ook af hoe ouders, naasten en professionals vragen of veranderingen kunnen bespreken.",
      },
      {
        title: "Als je het niet eens bent",
        text: "Je mag zeggen dat een afspraak niet werkt of dat je ontevreden bent. Bespreek bij wie je terechtkunt en welke route er is als je liever met iemand anders of onafhankelijk praat. De kwaliteits- en klachteninformatie helpt je verder.",
      },
    ],
    link: {
      href: "/ons-team",
      label: "Lees over deskundigheid en kwaliteitsafspraken",
    },
    complaintLink: {
      href: "/klachten",
      label: "Vragen, klachten en onafhankelijke ondersteuning",
    },
  },
  expertise: {
    eyebrow: "Vragen die duidelijkheid geven",
    title: "Deskundigheid voor jouw situatie",
    intro:
      "Naast onze teamfuncties en beroepsregistraties blijft jouw begeleidingsvraag het vertrekpunt. Vraag bij het kennismaken naar de mensen die daadwerkelijk betrokken worden en hoe hun deskundigheid aansluit op jouw doelen.",
    link: {
      href: "/contact",
      label: "Stel een vraag over de betrokken deskundigheid",
    },
  },
  organisation: {
    title: "Vragen over de organisatie of werken bij Zorgkompas?",
    paragraphs: [
      "Wil je een organisatorische vraag bespreken of contact met de directie? Neem via de contactpagina contact op en vermeld op hoofdlijnen waar je vraag over gaat. Deel daarbij geen dossier of medische gegevens; vraag eerst hoe noodzakelijke gevoelige informatie veilig kan worden gedeeld.",
      "Interesse in werken bij Zorgkompas? De pagina Werken bij bevat de vacatures en sollicitatiemogelijkheden. Vacatures zijn geen overzicht van het huidige team, de bezetting of een dienstrooster.",
    ],
    links: [
      { href: "/contact", label: "Contact met Zorgkompas of de directie" },
      { href: "/werken-bij", label: "Bekijk werken bij Zorgkompas" },
    ] satisfies ExperienceLink[],
  },
  introductionsTitle: "Leer onze mensen kennen",
  expertiseLabel: "Bevestigde deskundigheid",
  related: {
    title: "De begeleiding in het dagelijks leven",
    links: [
      { href: "/voor-jongeren", label: "Informatie voor jongeren" },
      { href: "/voor-ouders", label: "Meer informatie voor ouders en naasten" },
      {
        href: "/voor-verwijzers",
        label: "Afstemming voor verwijzers en gemeenten",
      },
      { href: "/over-ons", label: "Over Zorgkompas Groep" },
      { href: "/locaties", label: "Vergelijk onze woonlocaties De Linde en De Eik" },
      {
        href: "/een-dag-bij-zorgkompas",
        label: "Een dag bij Zorgkompas: illustratieve oefenmomenten",
      },
    ] satisfies ExperienceLink[],
  },
};

export const experiencePages: Record<string, Page> = {
  "/een-dag-bij-zorgkompas": {
    title: "Een dag bij Zorgkompas | Dagelijks leven en begeleiding",
    description:
      "Illustratieve momenten bij wonen met begeleiding voor jongeren van 12 tot 23 jaar: van opstaan en school tot koken, vrije tijd en afspraken over de slaapdienst.",
    eyebrow: "Een dag bij Zorgkompas",
    heading: "Een dag bij Zorgkompas",
    intro:
      "Hoe kan begeleiding terugkomen in een gewone dag? Van je tas klaarzetten tot koken of even rust nemen: samen oefenen met wat jij wilt leren.",
  },
  "/ons-team": {
    title: "Ons team en deskundigheid | Zorgkompas Groep",
    description:
      "Maak kennis met ons team bij Zorgkompas Groep: onze GZ-psycholoog met BIG-registratie, SKJ-geregistreerde medewerkers en vaste begeleiders rond de jongere.",
    eyebrow: "Ons team",
    heading: "Ons team en deskundigheid",
    intro:
      "Vijf functies, ieder met een eigen bijdrage. Maak kennis met onze GZ-psycholoog met BIG-registratie, SKJ-geregistreerde medewerkers en het vaste aanspreekpunt rond jouw begeleiding.",
  },
};

/** Alle zichtbare redactionele tekst uit dezelfde data als de componenten. */
function visibleText(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(visibleText);
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, item]) =>
      ["id", "href", "src", "alt"].includes(key) ? [] : visibleText(item)
    );
  }
  return [];
}

export const extraExperienceSearchText: Record<string, string> = {
  "/een-dag-bij-zorgkompas": visibleText([
    experiencePages["/een-dag-bij-zorgkompas"],
    dayContent,
    dayMoments,
  ]).join(" "),
  "/ons-team": visibleText([
    experiencePages["/ons-team"],
    teamContent,
    teamRoles,
    teamRolesContent,
    teamRegistrations,
    teamCooperation,
    teamExpertiseQuestions,
    teamIntroductions,
  ]).join(" "),
};

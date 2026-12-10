import { woonlocaties } from "./locations";
import { knowledgePages } from "./knowledge";
import { knowledgeDirectoryCategories } from "./knowledge-directory";
import { experiencePages } from "./experience";
import { homepageCopy } from "./homepage";

export { woonlocaties };

export const site = {
  name: "Zorgkompas Groep",
  origin: "https://www.zorgkompasgroep.nl",
  phone: "+31 6 14262385",
  tel: "tel:+31614262385",
  whatsapp: "https://wa.me/31614262385",
  email: "info@zorgkompasgroep.nl",
  address: "Dorpsstraat 86",
  postalCode: "6909 AP",
  city: "Babberich",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Dorpsstraat+86+6909+AP+Babberich",
  kvk: "95320938",
  agb: "98108646",
  linkedin: "https://www.linkedin.com/company/zorgkompas-groep/",
};

export type Topic = {
  title: string;
  text: string;
  href?: string;
  label?: string;
};
export type Page = {
  title: string;
  description: string;
  keywords?: string[];
  eyebrow: string;
  heading: string;
  intro: string;
  bodyTitle?: string;
  paragraphs?: string[];
  topicsTitle?: string;
  topics?: Topic[];
  faq?: { question: string; answer: string }[];
  sources?: { label: string; href: string }[];
};

export const careAudience = {
  minAge: 12,
  maxAge: 23,
};

export const care = [
  {
    id: "wonen",
    href: "/24-uursbegeleiding",
    label: "Wonen met begeleiding",
    title: "24-uursbegeleiding",
    text: "Voor jongeren van 12 tot 23 jaar: kleinschalig wonen in Babberich of Arnhem en oefenen met het dagelijks leven. We bespreken welke woonplek en begeleiding passen.",
    points: [
      "24-uursbegeleiding met slaapdienst",
      "Persoonlijke doelen, evaluatie en netwerkafstemming",
    ],
  },
  {
    id: "ambulant",
    href: "/ambulante-begeleiding",
    label: "In je eigen omgeving",
    title: "Ambulante begeleiding",
    text: "Voor jongeren van 12 tot 23 jaar: ondersteuning in de eigen omgeving, bijvoorbeeld thuis of in de wijk. Oefenen met structuur, overzicht en zelfstandigheid zonder bij ons te wonen.",
    points: [
      "Begeleiding afgestemd op jouw hulpvraag",
      "Persoonlijke doelen, evaluatie en netwerkafstemming",
    ],
    formalLabel: "In de eigen omgeving",
    formalPoints: [
      "Begeleiding afgestemd op de hulpvraag",
      "Persoonlijke doelen, evaluatie en netwerkafstemming",
    ],
  },
];

// Een kamer of studio is woonruimte binnen het woonaanbod, geen derde zorgvorm.
export const primaryCare = care;

export const homeFaq = [
  {
    question: "Voor wie is Zorgkompas Groep er?",
    answer:
      "Wij begeleiden jongeren van 12 tot 23 jaar die tijdelijk niet thuis kunnen wonen of ondersteuning nodig hebben in het dagelijks leven. In een eerste gesprek bespreken we of ons aanbod aansluit bij de vraag.",
  },
  {
    question: "Kan ik eerst vrijblijvend overleggen?",
    answer:
      "Ja. Je kunt bellen, mailen of WhatsApp openen voor een algemene vraag. Vertel kort waar je een vraag over hebt. De contacthulp opent een mailconcept dat je zelf verstuurt; dat is nog geen formele aanmelding. Deel geen BSN, dossier of medische informatie.",
  },
  {
    question: "Hoe regel ik jeugdhulp?",
    answer:
      "Voor jeugdhulp is de gemeente een belangrijk aanspreekpunt, bijvoorbeeld via het jeugdteam of wijkteam. Voor bepaalde vormen van jeugdhulp kan ook een arts verwijzen. Welke route en financiering passend zijn, hangt af van je situatie en leeftijd. Bespreek dit met je gemeente, verwijzer en met ons.",
  },
  {
    question: "Is er direct een plek beschikbaar?",
    answer:
      "Beschikbaarheid en de passendheid van een plek kunnen veranderen. Neem contact op voor de actuele situatie. We doen geen toezegging over een plaatsing voordat de hulpvraag en de benodigde afspraken zijn besproken.",
  },
];

export const pages: Record<string, Page> = {
  "/": {
    title: "Jeugdzorg Gelderland voor jongeren | Zorgkompas",
    description:
      "Jeugdzorg in Gelderland voor jongeren van 12 tot 23 jaar: wonen met begeleiding in Babberich of Arnhem en ambulante begeleiding thuis of in de wijk.",
    keywords: [
      "jeugdzorg Gelderland",
      "jeugdhulp jongeren",
      "begeleid wonen jongeren",
      "ambulante begeleiding jongeren",
      "Babberich Arnhem",
    ],
    eyebrow: "Kleinschalige jeugdhulp · 12 tot 23 jaar",
    heading: homepageCopy.heading,
    intro: homepageCopy.intro,
  },
  "/zorg-en-begeleiding": {
    title: "Jeugdzorg: wonen of ambulante begeleiding | Zorgkompas",
    description:
      "Jeugdzorg voor jongeren van 12 tot 23 jaar: wonen met 24-uursbegeleiding in Babberich of Arnhem, of ambulante begeleiding thuis en in de wijk.",
    eyebrow: "Onze begeleiding",
    heading: "Wonen of ambulante begeleiding voor jongeren",
    intro:
      "Zorgkompas biedt twee vormen van begeleiding voor jongeren van 12 tot 23 jaar: wonen met 24-uursbegeleiding en ambulante begeleiding in de eigen omgeving.",
    bodyTitle: "Welke vorm sluit aan op jouw vraag?",
    paragraphs: [
      "Zoek je een woonplek met begeleiding of steun in je eigen omgeving? De hulpvraag en wat je wilt leren zijn het vertrekpunt. Een kamer of de zelfstandige studio in De Eik is woonruimte binnen het woonaanbod, geen derde zorgvorm.",
      "Gentle Teaching en presentie vormen de basis: luisteren, aansluiten en samen oefenen, ook als iets niet meteen lukt. We werken met persoonlijke doelen en een begeleidingsplan, evalueren hoe het gaat en stemmen af met het betrokken netwerk. De vergelijking hieronder helpt om het verschil tussen wonen en ambulante begeleiding te begrijpen.",
    ],
    faq: [
      {
        question: "Hoe bepalen we welke begeleiding past?",
        answer:
          "We bespreken of je een woonplek met begeleiding zoekt of steun in je eigen omgeving. Wat lukt al, wat wil je leren en welke ondersteuning heb je nodig? Leeftijd alleen bepaalt niet of het aanbod past. Een eerste vraag is geen toezegging over zorg of een plek.",
      },
      {
        question: "Hoe werken we aan mijn doelen?",
        answer:
          "Met je begeleider kies je doelen die voor jou belangrijk en haalbaar zijn. In het dagelijks leven oefen je daarmee. Samen evalueren we wat lukt en welke steun of doelen moeten worden bijgesteld. Ouders, naasten en professionals kunnen meedenken waar dat passend en toegestaan is.",
      },
      ...homeFaq,
    ],
  },
  "/24-uursbegeleiding": {
    title: "Begeleid wonen in Gelderland voor jongeren | Zorgkompas",
    description:
      "Begeleid wonen voor jongeren van 12 tot 23 jaar in Babberich of Arnhem, Gelderland. Lees over 24-uursbegeleiding, woonlocaties, dagelijks leven en slaapdienst.",
    eyebrow: "24-uursbegeleiding",
    heading: "24-uursbegeleiding voor jongeren van 12 tot 23 jaar",
    intro:
      "Een woonplek met begeleiding dichtbij: De Linde in Babberich of De Eik in Arnhem. Je werkt aan je persoonlijke doelen en leert stap voor stap omgaan met het dagelijks leven.",
    bodyTitle: "Wonen, oefenen en samen kijken wat helpt",
    paragraphs: [
      "Je oefent met op tijd opstaan, persoonlijke verzorging, koken, boodschappen plannen, je woonruimte schoonhouden, wassen en overzicht over geld. Ook school, werk, vrije tijd en contact met anderen bespreken we samen. Herkennen wat je voelt, hulp vragen en verantwoordelijkheden dragen kunnen deel zijn van je doelen. Dit is geen vast programma: we stemmen de ondersteuning af op wat jij nodig hebt.",
      "Gentle Teaching en presentie geven richting aan de begeleiding. We nemen tijd voor contact, bieden duidelijke structuur en blijven respectvol als iets moeilijk gaat. Met je mentor of persoonlijk begeleider als vast aanspreekpunt werk je aan een persoonlijk begeleidingsplan. Samen evalueren we de doelen en stemmen we af met ouders, naasten en andere betrokkenen waar dat passend en toegestaan is.",
      "Overdag ondersteunen begeleiders je bij het dagelijks leven. ’s Nachts is er een slaapdienst aanwezig; dit is geen voortdurend wakkere nachtdienst. Bespreek vooraf welke ondersteuning en bereikbaarheidsafspraken bij jouw situatie en de concrete woonplek horen.",
    ],
    topicsTitle: "Woonplekken en dagelijks leven",
    topics: [
      ...woonlocaties.map(location => ({
        title: `${location.name} · ${location.city}`,
        text: location.summary,
        href: location.href,
        label: `Ontdek ${location.name}`,
      })),
      {
        title: "Hoe kan een dag eruitzien?",
        text: "Lees een illustratief dagverloop met ruimte voor school of werk, praktische taken, contact en rust. Jouw afspraken en doelen bepalen hoe je dag eruitziet; het is geen vast rooster.",
        href: "/een-dag-bij-zorgkompas",
        label: "Een dag bij Zorgkompas",
      },
    ],
    faq: [
      {
        question: "Hoe weet ik of deze woonvorm past?",
        answer:
          "Neem eerst contact op. We bespreken de leeftijd, de hulpvraag en de begeleiding die nodig is. Beschikbaarheid, een passende verwijzing en financiering moeten vooraf duidelijk zijn.",
      },
      {
        question: "Wie is mijn vaste aanspreekpunt?",
        answer:
          "Je hebt een mentor of persoonlijk begeleider als vast aanspreekpunt. Met diegene bespreek je je vragen over het wonen en je begeleiding.",
      },
      {
        question: "Kan ik familie of vrienden ontvangen?",
        answer:
          "Bezoekafspraken maken we in overleg, passend bij jouw situatie en eigen zorgplan.",
      },
      {
        question: "Kan ik in het weekend naar huis?",
        answer:
          "Of en hoe je in het weekend naar huis gaat, spreken we in overleg af, passend bij jouw situatie en eigen zorgplan.",
      },
      {
        question: "Wat kan ik voorbereiden voor een kennismaking?",
        answer:
          "Schrijf op wat je wilt leren, wat goed gaat en waar je steun bij nodig hebt. Denk aan wonen, school of werk en belangrijke mensen. Je kunt iemand meenemen die je vertrouwt. Vraag naar de dagelijkse begeleiding, bereikbaarheid, huisafspraken en het vervolg. Een gesprek verplicht je niet tot een plaatsing.",
      },
      {
        question: "Wat is het verschil met een eigen studio?",
        answer:
          "Een studio is een woonruimte; 24-uursbegeleiding is de ondersteuning. De zelfstandige studio van De Eik heeft een eigen badkamer en toilet en is onderdeel van het woonaanbod. Welke begeleiding en afspraken bij jou en de woonplek passen, bespreken we vooraf. Vergelijk de kamers en studio op de pagina ‘Een kamer of studio’.",
      },
    ],
  },
  "/ambulante-begeleiding": {
    title: "Ambulante jeugdzorg in Gelderland | Zorgkompas",
    description:
      "Ambulante begeleiding voor jongeren van 12 tot 23 jaar thuis of in de wijk. Samen werken aan structuur, overzicht en zelfstandigheid in Gelderland.",
    eyebrow: "Ambulante begeleiding",
    heading: "Ambulante begeleiding voor jongeren van 12 tot 23 jaar",
    intro:
      "Steun waar jouw leven zich afspeelt, bijvoorbeeld thuis of in de wijk. Samen oefenen met structuur, overzicht en zelfstandigheid zonder bij Zorgkompas te wonen.",
    bodyTitle: "Praktische steun in jouw dagelijks leven",
    paragraphs: [
      "Ambulante begeleiding krijg je in je eigen omgeving, bijvoorbeeld thuis of in de wijk. We kijken naar wat goed gaat en waar je extra steun nodig hebt.",
      "Je oefent bijvoorbeeld met afspraken bijhouden, een weekplanning maken, koken en boodschappen doen, huishouden, overzicht over post en geld of sociale contacten. Ook persoonlijke verzorging, omgaan met emoties, school, werk en verantwoordelijkheden kunnen onderwerp zijn. Dit zijn voorbeelden, geen vast pakket. We stemmen de doelen en begeleiding af op jouw hulpvraag en omgeving.",
      "Vanuit Gentle Teaching en presentie luisteren we naar wat jij belangrijk vindt en sluiten we aan bij je dagelijks leven. Je mentor of persoonlijk begeleider is je vaste aanspreekpunt. Samen kiezen we doelen, leggen we de passende ondersteuning vast in je begeleidingsplan en evalueren we wat helpt. Je netwerk betrekken we waar dat passend en toegestaan is. Ambulante begeleiding is geen 24-uurswoonbegeleiding; contactmomenten en bereikbaarheid worden afzonderlijk besproken.",
    ],
    topicsTitle: "Zo werken we samen",
    topics: [
      {
        title: "Structuur en overzicht",
        text: "Welke afspraken vragen aandacht, welke taken kun je zelf doen en waar helpt steun? We maken dagelijkse verantwoordelijkheden overzichtelijk en oefenen met een planning die bij je past.",
      },
      {
        title: "Doelen volgen en bijstellen",
        text: "We kijken samen of de gekozen doelen en ondersteuning nog passen. Wat lukt al in jouw omgeving, wat blijft moeilijk en wat wil je anders oefenen? Je eigen ervaring telt mee.",
        href: "/werkwijze",
        label: "Lees over plannen en evaluaties",
      },
      {
        title: "Samen met je netwerk",
        text: "Afstemmen met ouders, naasten en betrokken professionals, passend bij toestemming en situatie.",
      },
    ],
    faq: [
      {
        question: "In welke regio is ambulante begeleiding mogelijk?",
        answer:
          "Bespreek met ons of begeleiding in jouw woonplaats mogelijk is. We kijken naar je hulpvraag en de afspraken met de betrokken gemeente.",
      },
      {
        question: "Is ambulante begeleiding hetzelfde als behandeling?",
        answer:
          "Nee. Begeleiding ondersteunt je bij het dagelijks functioneren. Behandeling kan bijvoorbeeld gericht zijn op een psychische aandoening en vraagt andere deskundigheid. Bespreek met je verwijzer of begeleiding, behandeling of een combinatie nodig is.",
      },
      {
        question: "Hoe vaak spreken we af en hoe is de bereikbaarheid?",
        answer:
          "Contactmomenten, duur en bereikbaarheid hangen af van je hulpvraag en de gemaakte afspraken. Bespreek vóór de start wanneer je begeleiding krijgt en wat je tussen contactmomenten kunt doen als je een vraag hebt. Er geldt niet automatisch de bereikbaarheid van een woonlocatie.",
      },
      {
        question: "Hoe kan ik beginnen en welke verwijzing is nodig?",
        answer:
          "Je kunt zelf een eerste algemene vraag stellen via onze contactpagina. De contacthulp opent een mailconcept dat je zelf verstuurt; dit is geen formele aanmelding. Welke verwijzing, beschikking of andere afspraak nodig is, hangt af van leeftijd en hulpvraag. Stem de route vóór een mogelijke start af met ons en je gemeente of verwijzer.",
      },
      {
        question: "Hoe wordt de begeleiding betaald?",
        answer:
          "Bespreek vóór de start wie de ondersteuning betaalt en of er kosten voor jou zijn. Financiering en de mogelijkheid voor Zorgkompas om binnen die route te leveren moeten worden bevestigd. Vanaf 18 jaar verandert de zorgroute meestal; onze pagina ‘18 jaar, en dan?’ legt de landelijke mogelijkheden en voorwaarden uit.",
      },
    ],
    sources: [
      {
        label: "Jeugdhulp aanvragen — Regelhulp/VWS",
        href: "https://www.regelhulp.nl/onderwerpen/wetten-regels/jeugdwet/jeugdhulp-regelen",
      },
      {
        label: "Jeugdhulp vanaf 18 jaar — Regelhulp/VWS",
        href: "https://www.regelhulp.nl/onderwerpen/zorg-organiseren/van-jeugd-naar-18/vanuit-de-jeugdwet",
      },
    ],
  },
  "/wonen-en-studios": {
    title: "Kamer of studio met begeleiding | Zorgkompas",
    description:
      "Bekijk kamers en studio’s met begeleiding voor jongeren in De Linde in Babberich en De Eik in Arnhem. Vergelijk indeling en woonomgeving.",
    eyebrow: "Een kamer of studio",
    heading: "Welke woonplek past bij jou?",
    intro:
      "Een kamer of studio binnen onze kleinschalige woonbegeleiding voor jongeren van 12 tot 23 jaar. Bekijk de indeling van De Linde en De Eik en bespreek welke woonruimte én ondersteuning passen.",
    bodyTitle: "Woonruimte en begeleiding zijn twee verschillende vragen",
    paragraphs: [
      "Je oefent met boodschappen doen, koken, je woonruimte schoonhouden, wassen en omgaan met geld. Ook plannen, hulp vragen en contacten onderhouden kunnen doelen zijn. We stemmen af wat je wilt leren en welke steun je nodig hebt.",
      "Een kamer of studio beschrijft de woonruimte, niet automatisch de begeleiding die je krijgt. Bespreek vooraf de ondersteuning en afspraken voor de woonplek die je overweegt. De genoemde aantallen zeggen niets over actuele beschikbaarheid.",
    ],
    topicsTitle: "Vergelijk onze woonplekken",
    topics: [
      {
        title: "Kamers en studio’s in De Linde · Babberich",
        text: "De Linde heeft 6 kamers in totaal: 3 kamers op de begane grond en 3 studio’s op de eerste verdieping.",
        href: "/locaties/de-linde",
        label: "Bekijk De Linde",
      },
      {
        title: "Kamers en een studio in De Eik · Arnhem",
        text: "De Eik heeft 3 kamers in totaal. Eén daarvan is een zelfstandige studio met een eigen badkamer en toilet; de studio komt dus niet boven op het aantal kamers.",
        href: "/locaties/de-eik",
        label: "Bekijk De Eik",
      },
      {
        title: "Woonruimte en begeleiding",
        text: "Bespreek je woonvraag en welke steun je nodig hebt. Je kunt via de contactpagina een mailconcept voorbereiden dat je zelf verstuurt. Dit reserveert geen kamer of studio. Deel geen BSN, dossier of medische informatie.",
        href: "/contact",
        label: "Bespreek een kamer of studio",
      },
    ],
    faq: [
      {
        question:
          "Moet ik al alles zelfstandig kunnen voor een kamer of studio?",
        answer:
          "Nee. Je hoeft niet alles alleen te kunnen. We bespreken wat je al kunt, wat je wilt leren en welke hulp nodig is om te beoordelen of een kamer of studio bij jouw situatie past. Zelfstandiger worden betekent ook weten wanneer je hulp vraagt.",
      },
      {
        question: "Heb ik in een studio altijd 24 uur begeleiding?",
        answer:
          "De naam van de woonruimte bepaalt niet welke ondersteuning je krijgt. Bespreek vooraf welke begeleiding, bereikbaarheid en afspraken bij jouw situatie en de studio horen. Onze uitleg over 24-uursbegeleiding beschrijft het woonaanbod en de slaapdienst; de concrete afspraken maak je voor jouw woonplek.",
      },
      {
        question: "Wat kan ik voorbereiden voor een kennismaking?",
        answer:
          "Schrijf op wat je wilt leren, wat goed gaat en waar je steun bij nodig hebt. Denk aan wonen, school of werk en belangrijke mensen. Je kunt iemand meenemen die je vertrouwt. Vraag naar de dagelijkse begeleiding, bereikbaarheid, huisafspraken en het vervolg. Een gesprek verplicht je niet tot een plaatsing.",
      },
    ],
  },
  "/over-ons": {
    title: "Over Zorgkompas Groep | Kleinschalige jeugdhulp",
    description:
      "Zorgkompas biedt woon- en ambulante begeleiding voor jongeren van 12 tot 23 jaar. Lees over onze drijfveren, Gentle Teaching en samenwerking met het netwerk.",
    eyebrow: "Over Zorgkompas Groep",
    heading: "Over Zorgkompas Groep",
    intro:
      "Zorgkompas Groep biedt kleinschalige woon- en ambulante begeleiding aan jongeren van 12 tot 23 jaar. We verbinden een betrouwbare relatie met concrete stappen in het dagelijks leven.",
    bodyTitle: "Wat ons drijft en hoe dat zichtbaar wordt",
    paragraphs: [
      "Onze woonlocaties zijn De Linde in Babberich (6 kamers: 3 kamers op de begane grond en 3 studio’s op de eerste verdieping) en De Eik in het Arnhemse Statenkwartier (3 kamers in totaal, waaronder 1 zelfstandige studio met een eigen badkamer en toilet). Daarnaast bieden we ambulante begeleiding in de eigen omgeving. We kijken naar de jongere achter de hulpvraag: wat gaat goed, wie zijn belangrijk en wat wil de jongere leren? Kleinschaligheid betekent hier dat begeleiding aansluit bij de persoonlijke situatie, niet dat iedereen hetzelfde traject volgt.",
      "Vanuit Gentle Teaching bouwen we aan een relatie waarin een jongere zich veilig, geaccepteerd en verbonden kan voelen. We benaderen jongeren met geduld en respect, ook als iets moeilijk gaat. De presentiebenadering betekent dat we aandachtig luisteren, aansluiten bij het dagelijks leven en samen onderzoeken wat op dat moment helpt.",
      "Een mentor of persoonlijk begeleider is het vaste aanspreekpunt. Met de jongere maken we een persoonlijk begeleidingsplan, volgen we de doelen en evalueren we wat helpt. Duidelijke afspraken geven structuur en laten ruimte om te oefenen, fouten te maken en eigen keuzes te ontwikkelen. Groei kan zichtbaar worden in zelf koken, overzicht houden over geld, naar school of werk gaan, emoties begrijpen of verantwoordelijkheid nemen voor een afspraak.",
      "Binnen Zorgkompas Groep werken SKJ-geregistreerde medewerkers en is een GZ-psycholoog met BIG-registratie betrokken. We werken samen met de jongere en betrekken ouders en verzorgers waar dat passend is. Met gemeenten, scholen en andere betrokken professionals stemmen we af over de ondersteuning en de doelen. Daarbij houden we rekening met de wensen, leeftijd en privacy van de jongere en de geldende afspraken over het delen van informatie.",
    ],
    topicsTitle: "Onze uitgangspunten in de praktijk",
    topics: [
      {
        title: "Onze visie",
        text: "Een betrouwbare relatie is de basis voor ontwikkeling. Daarom luisteren we ook als iets niet lukt en zoeken we samen welke steun helpt. Zelfstandigheid betekent eigen keuzes oefenen én weten wanneer je hulp kunt vragen.",
      },
      {
        title: "Onze missie",
        text: "Met begeleiding bij wonen en het dagelijks leven werken jongeren aan haalbare doelen. Een grote wens maken we kleiner: wat wil je oefenen, welke steun heb je nodig en hoe merk je dat een volgende stap lukt?",
      },
      {
        title: "Onze kernwaarden",
        text: "Vertrouwen, veiligheid, kleinschaligheid, echtheid en groei geven richting aan ons werk. Dat betekent aandachtig luisteren, duidelijk zijn over afspraken en samen kijken welke volgende stap past.",
        href: "/werkwijze",
        label: "Lees over onze werkwijze",
      },
      {
        title: "Wie helpt bij de begeleiding?",
        text: "Lees hoe het vaste aanspreekpunt, onze SKJ-geregistreerde medewerkers en onze GZ-psycholoog met BIG-registratie samenwerken rond de jongere en het betrokken netwerk.",
        href: "/ons-team",
        label: "Ons team en de begeleidingsrollen",
      },
      {
        title: "Onze woonlocaties: De Linde en De Eik",
        text: "De Linde in Babberich (6 kamers: 3 kamers op de begane grond en 3 studio’s op de eerste verdieping) en De Eik in Arnhem (3 kamers in totaal, waaronder 1 zelfstandige studio met een eigen badkamer en toilet).",
        href: "/locaties",
        label: "Bekijk onze woonlocaties",
      },
      {
        title: "Organisatiegegevens en contact",
        text: "Zorgkompas Groep is geregistreerd onder KvK-nummer 95320938 en AGB-code 98108646. Ons openbare bezoekadres is Dorpsstraat 86, 6909 AP Babberich (op afspraak).",
        href: "/contact",
        label: "Neem contact op",
      },
    ],
  },
  "/werkwijze": {
    title: "Gentle Teaching en onze werkwijze | Zorgkompas Groep",
    description:
      "Begeleiding vanuit Gentle Teaching en presentie: een vast aanspreekpunt, persoonlijke doelen, oefenen in het dagelijks leven, evaluatie en netwerkafstemming.",
    eyebrow: "Onze werkwijze",
    heading: "Onze werkwijze: relatie, vertrouwen en ontwikkeling",
    intro:
      "Je veilig, gezien en gehoord voelen helpt om te kunnen oefenen. Vanuit Gentle Teaching en presentie bouwen we aan contact en werken we samen aan jouw doelen.",
    bodyTitle: "Aansluiten bij jou, ook als iets moeilijk gaat",
    paragraphs: [
      "Met Gentle Teaching staat een betrouwbare relatie centraal: je mag ervaren dat je erbij hoort en de moeite waard bent. We nemen tijd voor contact en bieden duidelijke, zorgzame structuur. Ook als iets niet lukt, blijven we respectvol en zoeken we samen welke steun helpt.",
      "De presentiebenadering betekent dat we aandachtig luisteren en je leren kennen in het dagelijks leven. Wat is voor jou belangrijk, wat gaat goed en waar loop je tegenaan? Daar sluiten we onze begeleiding en ons tempo op aan. Ouders, naasten en andere professionals worden betrokken waar dat passend en toegestaan is.",
      "Bij het kennismaken verkennen we jouw situatie en of onze begeleiding aansluit. Dat is iets anders dan een automatische start na een eerste contact. In de begeleiding is een mentor of persoonlijk begeleider je vaste aanspreekpunt; waar nodig denken SKJ-geregistreerde medewerkers en onze GZ-psycholoog met BIG-registratie mee. Het verloop en de duur stemmen we af op jouw situatie; er is geen vaste trajectduur die voor iedereen geldt. De benadering geldt bij wonen én bij ambulante begeleiding, in een verschillende dagelijkse omgeving.",
    ],
    topicsTitle: "Van persoonlijke doelen naar dagelijks oefenen",
    topics: [
      {
        title: "Samen doelen kiezen",
        text: "We bespreken wat je wilt leren en welke steun daarbij past. In je begeleidingsplan verbinden we jouw doelen aan concrete afspraken. Bijvoorbeeld overzicht over geld, omgaan met emoties of een ritme voor school of werk.",
      },
      {
        title: "Oefenen en afstemmen",
        text: "Je oefent in het dagelijks leven: koken, boodschappen, huishouden, plannen, sociale contacten of verantwoordelijkheid voor afspraken. We bieden structuur en ruimte voor eigen regie. Met je netwerk stemmen we af wie kan helpen en welke informatie gedeeld mag worden.",
      },
      {
        title: "Samen evalueren en bijstellen",
        text: "We bespreken wat al lukt, waar steun nodig blijft en of je doelen nog passen. Je eigen ervaring en de inbreng van betrokkenen helpen om afspraken bij te stellen. Je kunt ook tussendoor aangeven dat iets anders nodig is.",
      },
      {
        title: "Wonen of begeleiding in je eigen omgeving",
        text: "Bekijk waar de begeleiding plaatsvindt en wat de twee vormen betekenen. De woonruimte en bereikbaarheid horen bij de concrete afspraken, niet bij de naam van de methode.",
        href: "/zorg-en-begeleiding",
        label: "Vergelijk beide begeleidingsvormen",
      },
    ],
    faq: [
      {
        question: "Wat staat er in een begeleidingsplan?",
        answer:
          "In een persoonlijk begeleidingsplan staan jouw doelen, de ondersteuning die daarbij past en de afspraken met betrokkenen. Denk aan een dagritme, koken, school of werk. Je bespreekt met je begeleider wat je wilt leren, wie meedenkt en welke informatie gedeeld mag worden. Ook spreek je af wanneer je samen kijkt of de aanpak nog aansluit. De afspraken verschillen per jongere.",
      },
      {
        question: "Hoe wordt duidelijk of de begeleiding helpt?",
        answer:
          "Tijdens een evaluatie bespreken we samen wat al lukt, waar steun nodig blijft en welke doelen of afspraken moeten veranderen. Je eigen ervaring staat centraal. Ouders, naasten en professionals denken mee waar dat passend en toegestaan is. De evaluatiemomenten en het vastleggen van aangepaste afspraken bespreken we voor jouw begeleiding. Ook tussendoor kun je aangeven dat iets anders nodig is.",
      },
    ],
  },
  "/voor-jongeren": {
    title: "Jeugdzorg voor jongeren van 12–23 jaar | Zorgkompas",
    description:
      "Informatie over jeugdzorg voor jongeren van 12 tot 23 jaar: wonen, ambulante begeleiding, doelen, privacy en eerste contact.",
    eyebrow: "Voor jongeren",
    heading: "Voor jongeren: wonen en ambulante begeleiding",
    intro:
      "Ben je tussen 12 en 23 jaar en zoek je hulp bij wonen of het dagelijks leven? Je hoeft nog niet precies te weten wat je nodig hebt. Vertel wat je wilt veranderen; we luisteren en denken met je mee.",
    bodyTitle: "Waar wil jij aan werken?",
    paragraphs: [
      "In een eerste gesprek leren we elkaar kennen. Wat gaat goed? Wat vind je moeilijk? Wat wil je anders? Je mag vragen stellen en iemand meenemen die je vertrouwt.",
      "Woon je bij Zorgkompas, dan krijg je ondersteuning op een kleinschalige woonplek: De Linde in Babberich (6 kamers: 3 kamers op de begane grond en 3 studio’s op de eerste verdieping) of De Eik in Arnhem (3 kamers in totaal, waaronder 1 zelfstandige studio met een eigen badkamer en toilet). Bij onze 24-uursbegeleiding is er een slaapdienst; de afspraken over hulp en bereikbaarheid bespreken we vooraf. Met ambulante begeleiding krijg je steun in je eigen omgeving, bijvoorbeeld thuis of in de wijk, zonder bij ons te wonen.",
      "Als begeleiding passend is, kies je met je begeleider doelen. Misschien wil je een dagritme opbouwen, zelf koken, boodschappen doen, je huishouden of geld regelen, omgaan met gevoelens, naar school of werk gaan of contact met anderen onderhouden. We oefenen in kleine stappen en evalueren samen wat helpt. Vanuit Gentle Teaching en presentie blijven we luisteren en respectvol begeleiden als iets niet lukt. Je mag vertellen wat je prettig vindt en wat niet.",
    ],
    topicsTitle: "Jouw vragen, keuzes en mensen om je heen",
    topics: [
      {
        title: "Jouw keuzes en vragen",
        text: "Je mening doet ertoe. Vraag om uitleg bij doelen en afspraken en vertel wat jij wilt oefenen. We bespreken ook wie kan meedenken en welke informatie met ouders, naasten of professionals gedeeld mag worden.",
        href: "/werkwijze",
        label: "Zo werken we aan jouw doelen",
      },
      {
        title: "Wie is er voor jou?",
        text: "Je mentor of persoonlijk begeleider is je vaste aanspreekpunt. Waar nodig denken ook SKJ-geregistreerde medewerkers en onze GZ-psycholoog met BIG-registratie mee over passende ondersteuning.",
        href: "/ons-team",
        label: "Lees over ons team en deskundigheid",
      },
      {
        title: "Onze woonlocaties: De Linde en De Eik",
        text: "Wonen in een dorpse omgeving in Babberich of dicht bij de stad in Arnhem? Bekijk de kamerindeling en omgeving van beide woonlocaties.",
        href: "/locaties",
        label: "Bekijk De Linde en De Eik",
      },
      {
        title: "Een dag bij Zorgkompas",
        text: "Hoe passen school of werk, praktische taken, contact en rust in een dag? Bekijk een illustratief dagverloop, geen vast rooster voor iedere jongere.",
        href: "/een-dag-bij-zorgkompas",
        label: "Bekijk een voorbeeld van een dag",
      },
      {
        title: "Iemand die luistert",
        text: "Je kunt met je begeleider praten. Wil je liever iemand onafhankelijk spreken? JeugdStem biedt gratis ondersteuning bij vragen of klachten over jeugdhulp.",
        href: "https://jeugdstem.nl/",
        label: "Naar JeugdStem",
      },
      {
        title: "Als iets niet goed voelt",
        text: "Je mag altijd zeggen dat je ergens ontevreden over bent. Lees welke stappen je kunt zetten.",
        href: "/klachten",
        label: "Vragen en klachten",
      },
    ],
    faq: [
      {
        question: "Moet ik meteen mijn hele verhaal vertellen?",
        answer:
          "Nee. Vertel bij een eerste contact alleen wat nodig is om je vraag te begrijpen. De contacthulp maakt een mailconcept dat je zelf verstuurt; er wordt niet automatisch iets aangemeld. Deel geen BSN, medische informatie of dossier via gewone e-mail of WhatsApp. Bespreek eerst hoe je gevoelige informatie veilig kunt delen.",
      },
      {
        question: "Wat verandert er als ik 18 jaar word?",
        answer:
          "Jeugdhulp stopt meestal bij 18 jaar. Verlenging tot maximaal 23 jaar kan alleen onder voorwaarden en gebeurt niet automatisch. Onze doelgroep 12–23 betekent dus niet dat je hulp vanzelf doorgaat. Bespreek op tijd met je begeleider, gemeente of verwijzer wat nodig blijft. De pagina ‘18 jaar, en dan?’ legt de landelijke vervolgroutes en voorbereiding uit.",
      },
      {
        question: "Hoe bereid ik me voor op mijn volgende woonstap?",
        answer:
          "Zet je wensen voor wonen, school of werk, geld en steun op een rij met iemand die je vertrouwt. Regelhulp adviseert rond 16 jaar te beginnen met een toekomstplan. Vraag je begeleider en gemeente wie helpt om de stappen te bewaken. Op ‘18 jaar, en dan?’ vind je onderwerpen om samen te bespreken; de website regelt geen vervolgplek.",
      },
    ],
    sources: [
      {
        label: "Jeugdhulp vanaf 18 jaar — Regelhulp/VWS",
        href: "https://www.regelhulp.nl/onderwerpen/zorg-organiseren/van-jeugd-naar-18/vanuit-de-jeugdwet",
      },
      {
        label: "Een toekomstplan maken — Regelhulp/VWS",
        href: "https://www.regelhulp.nl/onderwerpen/zorg-organiseren/van-jeugd-naar-18/toekomstplan-jeugd",
      },
    ],
  },
  "/voor-ouders": {
    title: "Jeugdzorg voor ouders en naasten | Zorgkompas",
    description:
      "Informatie voor ouders en naasten over jeugdzorg voor jongeren van 12 tot 23 jaar, wonen, ambulante begeleiding, betrokkenheid en privacy.",
    eyebrow: "Voor ouders & naasten",
    heading: "Voor ouders en naasten: samen werken aan passende begeleiding",
    intro:
      "Zoekt u woon- of ambulante begeleiding voor een jongere van 12 tot 23 jaar? Hier leest u wat de jongere kan oefenen, hoe we doelen volgen en welke rol u en het netwerk kunnen hebben.",
    bodyTitle: "Uw rol, contact en evaluaties",
    paragraphs: [
      "Wij begeleiden jongeren die ondersteuning nodig hebben bij wonen, structuur en het dagelijks leven. Wonen met begeleiding vindt plaats in De Linde in Babberich (6 kamers: 3 kamers op de begane grond en 3 studio’s op de eerste verdieping) of De Eik in het Arnhemse Statenkwartier (3 kamers in totaal, waaronder 1 zelfstandige studio met een eigen badkamer en toilet); ambulante begeleiding vindt bijvoorbeeld thuis of in de wijk plaats. Samen beoordelen we of de hulpvraag en de benodigde ondersteuning aansluiten op ons aanbod.",
      "Gentle Teaching en presentie betekenen: vertrouwen opbouwen, aandachtig luisteren en aansluiten bij de jongere. Dat wordt concreet bij dagritme, omgaan met emoties, huishouden, koken, boodschappen, geld, school, werk en sociale contacten. De mentor of persoonlijk begeleider is het vaste aanspreekpunt. We werken met een persoonlijk begeleidingsplan en evalueren samen de doelen en passende steun. Bij de 24-uurswoonbegeleiding is er ’s nachts een slaapdienst; ambulante contact- en bereikbaarheidsafspraken worden apart besproken.",
      "Ouders en naasten kennen een jongere op een andere manier dan een begeleider. Die kennis is waardevol bij doelen en evaluaties. We bespreken uw rol, contact en het delen van informatie met het betrokken netwerk. Wensen, leeftijd, gezag of wettelijke vertegenwoordiging, toestemming en privacy spelen daarbij mee. Betrokken zijn betekent niet automatisch toegang hebben tot alle gegevens.",
    ],
    topicsTitle: "Wat wilt u weten over de begeleiding?",
    topics: [
      {
        title: "Passende begeleiding",
        text: "Wonen met begeleiding of ondersteuning in de eigen omgeving: de hulpvraag bepaalt wat nodig is. Bekijk de verschillen en bespreek welke begeleiding en woonomgeving passen.",
        href: "/zorg-en-begeleiding",
        label: "Vergelijk de begeleiding",
      },
      {
        title: "Woonlocaties: De Linde en De Eik",
        text: "Bekijk de kamerindeling, begeleiding en woonomgeving van De Linde in Babberich en De Eik in Arnhem.",
        href: "/locaties",
        label: "Vergelijk onze woonlocaties",
      },
      {
        title: "Kennismaken en aanmelden",
        text: "U kunt eerst een vraag stellen. De contacthulp opent een mailconcept dat u zelf verstuurt. Bij een mogelijke kennismaking bespreken we vragen en verwachtingen; passendheid, beschikbaarheid en financiering moeten vóór een start duidelijk zijn. Een eerste gesprek is geen zorgtoezegging.",
        href: "/aanmelden",
        label: "Eerste contact en aanmelden",
      },
      {
        title: "Begeleidingsplan en evaluaties",
        text: "In het begeleidingsplan staan doelen en passende ondersteuning. Bespreek hoe u betrokken wordt, welke informatie gedeeld mag worden en wanneer de voortgang wordt geëvalueerd. Nieuwe afspraken sluiten aan op wat de jongere nodig heeft.",
        href: "/werkwijze",
        label: "Onze werkwijze",
      },
      {
        title: "Een indruk van het dagelijks leven",
        text: "Lees hoe persoonlijke doelen kunnen terugkomen in school of werk, praktische taken, contact en rust. Het dagverloop is een illustratie, geen voorgeschreven programma voor iedere jongere.",
        href: "/een-dag-bij-zorgkompas",
        label: "Een dag bij Zorgkompas",
      },
      {
        title: "Het vaste aanspreekpunt en deskundigheid",
        text: "De mentor of persoonlijk begeleider verbindt vragen, doelen en afspraken. Waar nodig denken SKJ-geregistreerde medewerkers en onze GZ-psycholoog met BIG-registratie mee.",
        href: "/ons-team",
        label: "Ons team en de begeleidingsrollen",
      },
    ],
    faq: [
      {
        question: "Welke vragen helpen bij een kennismaking?",
        answer:
          "Vertel wat de jongere zelf wil, wat thuis en op school goed gaat en waar steun nodig is. Vraag naar dagelijkse begeleiding, oudercontact, privacy en huisafspraken. Deel alleen informatie voor de eerste verkenning; een dossier volgt via een afgesproken veilige route.",
      },
      {
        question: "Hoe blijft u betrokken bij de begeleiding?",
        answer:
          "We maken afspraken over het aanspreekpunt, contactmomenten en informatie die gedeeld mag worden. Leeftijd, gezag of wettelijke vertegenwoordiging, wensen, toestemming en wettelijke regels spelen mee. Ouders en naasten kunnen waardevolle informatie geven, maar hebben niet in iedere situatie automatisch toegang tot alle gegevens.",
      },
      {
        question: "Wat moet worden geregeld vóór de jongere 18 wordt?",
        answer:
          "Bespreek tijdig welke ondersteuning nodig blijft en wie het vervolg helpt organiseren. Jeugdhulp stopt meestal bij 18 jaar; verlenging tot maximaal 23 jaar is alleen onder voorwaarden mogelijk en niet automatisch. De doelgroep van Zorgkompas is geen garantie op voortzetting of financiering. Op ‘18 jaar, en dan?’ staan de landelijke routes en praktische regelzaken, met officiële bronnen.",
      },
      {
        question: "Wie kan onafhankelijk meedenken over de zorgroute?",
        answer:
          "Vraag de gemeente naar onafhankelijke cliëntondersteuning bij het voorbereiden van zorg en een toekomstplan. Voor vragen over rechten en klachten in jeugdhulp kunnen jongeren en ouders ook terecht bij JeugdStem.",
      },
    ],
    sources: [
      {
        label: "Jeugdhulp aanvragen — Regelhulp/VWS",
        href: "https://www.regelhulp.nl/onderwerpen/wetten-regels/jeugdwet/jeugdhulp-regelen",
      },
      {
        label: "Jeugdhulp vanaf 18 jaar — Regelhulp/VWS",
        href: "https://www.regelhulp.nl/onderwerpen/zorg-organiseren/van-jeugd-naar-18/vanuit-de-jeugdwet",
      },
      {
        label: "Een toekomstplan maken — Regelhulp/VWS",
        href: "https://www.regelhulp.nl/onderwerpen/zorg-organiseren/van-jeugd-naar-18/toekomstplan-jeugd",
      },
    ],
  },
  "/voor-verwijzers": {
    title: "Jeugdzorg voor verwijzers en gemeenten | Zorgkompas",
    description:
      "Overleg over jeugdzorg voor jongeren van 12 tot 23 jaar: wonen, ambulante begeleiding, hulpvraag, doelen, financiering en samenwerking.",
    eyebrow: "Voor verwijzers & gemeenten",
    heading: "Overleg voor verwijzers en gemeenten",
    intro:
      "Zorgkompas biedt kleinschalige woon- en ambulante begeleiding voor jongeren van 12 tot 23 jaar. Bij 24-uurswoonbegeleiding is er een slaapdienst. In een eerste overleg verkennen wij samen of onze begeleiding passend is; dat bevestigt geen plaatsing of financiering.",
    topicsTitle: "Begeleiding, doelen en netwerkafstemming",
    topics: [
      {
        title: "Begeleiding en ondersteuning in de nacht",
        text: "Vanuit Gentle Teaching en presentie begeleiden wij jongeren bij het oefenen in het dagelijks leven. Een mentor of persoonlijk begeleider is het vaste aanspreekpunt. Bij de 24-uurswoonbegeleiding is ’s nachts een slaapdienst aanwezig, geen voortdurend wakkere dienst. Bespreek vooraf met ons of de benodigde ondersteuning daarbij past.",
        href: "/24-uursbegeleiding",
        label: "Over wonen met begeleiding",
      },
      {
        title: "Begeleidingsplan en evaluaties",
        text: "Wij stemmen doelen, ondersteuning en afspraken per jongere af. Bespreek bij de start met ons wie het plan met de jongere opstelt, wanneer evaluaties plaatsvinden en hoe bijstellingen worden vastgelegd. Er is geen vaste trajectduur voor iedereen.",
        href: "/werkwijze",
        label: "Lees over begeleidingsplan en evaluaties",
      },
      {
        title: "Samenwerking en afstemming",
        text: "We bespreken wie het aanspreekpunt is en welke rol ouders, gemeente, school en andere betrokken professionals hebben. Informatie delen en deelname aan overleg hangen af van leeftijd, bevoegdheid, toestemming en de geldende afspraken.",
        href: "/aanmelden",
        label: "Afstemmen vóór de start",
      },
    ],
    faq: [
      {
        question: "Welke informatie is nodig voor de eerste beoordeling?",
        answer:
          "Voor een eerste overleg ontvangen wij graag de leeftijd, woonplaats, woon- of begeleidingsvraag, huidige ondersteuning en gewenste vervolgstap. Bespreek ook met ons de benodigde intensiteit en aandachtspunten voor veiligheid en daginvulling. Wij geven daarna aan welke verwijzing, beschikking of rapportage nodig is en hoe u die veilig kunt delen.",
      },
      {
        question: "Hoe worden passendheid en financiering afgestemd?",
        answer:
          "Een beschikbare plek is niet voldoende: wij kijken samen met u of de hulpvraag en benodigde ondersteuning aansluiten op ons aanbod en de concrete woonomgeving. Bespreek vóór de start de bevoegde financieringsroute, benodigde toestemming of besluitvorming en het mogelijke startmoment. Wij bespreken ook of Zorgkompas binnen die route kan leveren. Een eerste overleg is nog geen bevestiging van plaatsing of financiering.",
      },
      {
        question: "Wat verdient aandacht bij de overgang naar 18+?",
        answer:
          "Bespreek ruim vóór de 18e verjaardag welke ondersteuning nodig blijft en wie het vervolg coördineert. Jeugdhulp stopt meestal bij 18; verlenging kan alleen onder voorwaarden. De landelijke vervolgroutes op ‘18 jaar, en dan?’ zijn geen bevestiging dat Zorgkompas binnen iedere route levert. Stem bevoegdheden, financiering en de wensen en stappen in het toekomstplan afzonderlijk af.",
      },
    ],
    sources: [
      {
        label: "Jeugdhulp aanvragen — Regelhulp/VWS",
        href: "https://www.regelhulp.nl/onderwerpen/wetten-regels/jeugdwet/jeugdhulp-regelen",
      },
      {
        label: "Jeugdhulp vanaf 18 jaar — Regelhulp/VWS",
        href: "https://www.regelhulp.nl/onderwerpen/zorg-organiseren/van-jeugd-naar-18/vanuit-de-jeugdwet",
      },
      {
        label: "Een toekomstplan maken — Regelhulp/VWS",
        href: "https://www.regelhulp.nl/onderwerpen/zorg-organiseren/van-jeugd-naar-18/toekomstplan-jeugd",
      },
    ],
  },
  "/aanmelden": {
    title: "Aanmelden voor jeugdzorg | Zorgkompas",
    description:
      "Een eerste vraag over jeugdzorg voor jongeren van 12 tot 23 jaar? Lees hoe contact, verwijzing, passendheid en financiering worden afgestemd.",
    eyebrow: "Aanmelden",
    heading: "Eerste contact en aanmelden",
    intro:
      "Woon- of ambulante begeleiding nodig voor een jongere van 12 tot 23 jaar? Jongeren, ouders en verwijzers kunnen eerst een vraag stellen. Dat is een verkenning, nog geen formele aanmelding.",
    bodyTitle: "Wat kunt u alvast vertellen?",
    paragraphs: [
      "Vertel op hoofdlijnen de leeftijd, gemeente, woon- of ambulante begeleidingsvraag en wie al betrokken is. Wat gaat goed, waar is steun nodig en welke vervolgstap zoekt u? Deel geen dossier, BSN of medische informatie via gewone e-mail of WhatsApp. De contacthulp maakt een mailconcept dat u zelf controleert en verstuurt.",
      "Vóór een mogelijke start stemmen we af of de hulpvraag, benodigde ondersteuning en eventuele woonplek passen. Beschikbaarheid, een eventuele verwijzing of beschikking en financiering moeten duidelijk zijn. Vraag welke samenvatting, eerdere afspraken of andere documenten nodig zijn en hoe die veilig kunnen worden gedeeld. Een eerste vraag geeft geen toezegging over zorg, vergoeding of een plek.",
      "Bij een mogelijke kennismaking bespreken we wie aanwezig zijn en wie het aanspreekpunt voor het vervolg is. Maak duidelijk wie over de hulp mag beslissen en welke informatie gedeeld mag worden. Vanuit Gentle Teaching en presentie sluiten we aan bij de jongere. In de begeleiding werken we met persoonlijke doelen, een begeleidingsplan, evaluatie en netwerkafstemming; de concrete afspraken verschillen per jongere. Een verwijzing of financieringsbesluit vervangt die afstemming niet.",
    ],
    topicsTitle: "Zo begint het contact",
    topics: [
      {
        title: "1. Neem contact op",
        text: "Bel of mail ons voor een eerste verkenning. Ook jongeren en ouders kunnen zelf een vraag stellen.",
      },
      {
        title: "2. Samen verkennen",
        text: "We bespreken de hulpvraag en wie betrokken is. Zo wordt duidelijk of er een passende route is.",
      },
      {
        title: "3. Vervolg afspreken",
        text: "We stemmen af welke informatie nodig is en hoe die veilig gedeeld kan worden. Daarna bespreken we de volgende stap.",
      },
    ],
    faq: [
      {
        question: "Kan ik zonder verwijzing al contact opnemen?",
        answer:
          "Ja. Jongeren en ouders kunnen eerst een algemene vraag stellen. Voor de start kan een verwijzing, beschikking of andere afspraak nodig zijn. De gemeente is een belangrijk aanspreekpunt; voor bepaalde jeugdhulp kan een arts verwijzen. Welke route geldt, hangt af van uw situatie.",
      },
      {
        question: "Is een beschikbare plek automatisch een passende plek?",
        answer:
          "Nee. Naast beschikbaarheid moeten de hulpvraag, benodigde begeleiding en de woonomgeving bij elkaar passen. Bespreek ook veiligheid, daginvulling en de ondersteuning die al betrokken is. Een kennismaking of aanmelding is daarom niet automatisch een toezegging van zorg of een startdatum.",
      },
      {
        question: "Wie regelt de financiering?",
        answer:
          "Vóór de start stemt u met de gemeente, verwijzer of betrokken uitvoerder van uw zorgregeling af wie de zorg betaalt. Welke wet, verwijzing of beschikking geldt, hangt af van leeftijd en hulpvraag. Ook moet duidelijk zijn of Zorgkompas binnen die route zorg kan leveren. Een eerste contact bevestigt geen vergoeding.",
      },
      {
        question: "Wat verandert er als een jongere 18 jaar wordt?",
        answer:
          "De aanmeld- en financieringsroute kan veranderen: jeugdhulp stopt meestal bij 18 jaar en verlenging is alleen onder voorwaarden mogelijk tot maximaal 23 jaar. Onze doelgroep 12–23 is geen recht op jeugdhulp tot 23. Bespreek de route en Zorgkompas’ leveringsmogelijkheid vooraf met de gemeente of verwijzer. De landelijke uitleg staat op ‘18 jaar, en dan?’.",
      },
    ],
    sources: [
      {
        label: "Jeugdhulp aanvragen — Regelhulp/VWS",
        href: "https://www.regelhulp.nl/onderwerpen/wetten-regels/jeugdwet/jeugdhulp-regelen",
      },
      {
        label: "Jeugdhulp vanaf 18 jaar — Regelhulp/VWS",
        href: "https://www.regelhulp.nl/onderwerpen/zorg-organiseren/van-jeugd-naar-18/vanuit-de-jeugdwet",
      },
    ],
  },
  "/locaties": {
    title: "Woonlocaties in Gelderland | Zorgkompas",
    description:
      "Vergelijk woonlocaties met begeleiding voor jongeren in Babberich en Arnhem: De Linde en De Eik, met kamers, studio’s en persoonlijke ondersteuning.",
    eyebrow: "Onze woonlocaties",
    heading: "Woonlocaties in Gelderland: De Linde en De Eik",
    intro:
      "Kleinschalig wonen met begeleiding voor jongeren van 12 tot 23 jaar in Gelderland. De Linde in Babberich en De Eik in Arnhem verschillen in omgeving en kamerindeling. Bekijk de wooninformatie per huis.",
    bodyTitle: "Twee huizen met een verschillende indeling",
    paragraphs: [
      "De Linde heeft 6 kamers: 3 kamers op de begane grond en 3 studio’s op de eerste verdieping. De Eik heeft 3 kamers in totaal, waaronder 1 zelfstandige studio met een eigen badkamer en toilet. Deze aantallen zijn geen aanduiding van beschikbare plekken; neem contact op voor de actuele mogelijkheden.",
      "Ons openbare bezoekadres is Dorpsstraat 86, 6909 AP Babberich. Bezoek is op afspraak. Neem vooraf contact op, zodat u de juiste persoon spreekt en weet waar u wordt verwacht.",
      "Het bezoekadres is niet automatisch het adres van een woonplek. Vraag ons naar de woonomgeving, voorzieningen, bereikbaarheid en actuele mogelijkheden.",
    ],
    topicsTitle: "Vergelijk onze woonlocaties",
    topics: [
      ...woonlocaties.map(location => ({
        title: `${location.name} · ${location.city}`,
        text: location.summary,
        href: location.href,
        label: `Bekijk ${location.name}`,
      })),
      {
        title: "Openbaar bezoekadres · op afspraak",
        text: "Dorpsstraat 86, 6909 AP Babberich. Alleen op afspraak.",
        href: "https://www.google.com/maps/search/?api=1&query=Dorpsstraat+86+6909+AP+Babberich",
        label: "Plan uw route",
      },
      {
        title: "Een woonplek bespreken",
        text: "Stel een vraag over de woonomgeving, privacy, begeleiding en voorzieningen. Via de contactpagina kunt u een mailconcept maken dat u zelf verstuurt. Hiermee maakt u nog geen afspraak of formele aanmelding.",
        href: "/contact",
        label: "Stel een vraag over een woonplek",
      },
      {
        title: "Begeleiding verkennen",
        text: "Bekijk ons aanbod en bespreek met ons welke vorm past bij de vraag.",
        href: "/zorg-en-begeleiding",
        label: "Onze begeleiding",
      },
    ],
  },
  "/locaties/de-linde": {
    title: "Begeleid wonen in Babberich | De Linde",
    description:
      "De Linde is een woonlocatie voor jongeren van 12 tot 23 jaar in Babberich, Gelderland. Bekijk de kamers, studio’s en begeleiding.",
    eyebrow: "De Linde · Babberich",
    heading: "De Linde: begeleid wonen in Babberich",
    intro:
      "De Linde is onze kleinschalige woonlocatie in Babberich voor jongeren van 12 tot 23 jaar. Er zijn 6 kamers in totaal: 3 kamers beneden en 3 studio’s boven. Samen werken aan persoonlijke doelen, met begeleiding bij het dagelijks wonen.",
  },
  "/locaties/de-eik": {
    title: "Begeleid wonen in Arnhem | De Eik",
    description:
      "De Eik is een woonlocatie voor jongeren van 12 tot 23 jaar in Arnhem, Gelderland. Bekijk de kamers, studio en begeleiding.",
    eyebrow: "De Eik · Arnhem",
    heading: "De Eik: wonen met begeleiding in Arnhem",
    intro:
      "Kleinschalig wonen met begeleiding voor jongeren van 12 tot 23 jaar in het Arnhemse Statenkwartier, aan de oostzijde van het centrum. De Eik heeft 3 kamers in totaal, inclusief 1 zelfstandige studio met een eigen badkamer en toilet.",
  },
  "/kwaliteit": {
    title: "Kwaliteit en veiligheid: normen en vragen | Zorgkompas Groep",
    description:
      "Lees over relevante normen voor kwaliteit en veiligheid in jeugdhulp, persoonlijke doelen en evaluatie, klachten en onafhankelijke ondersteuning.",
    eyebrow: "Kwaliteit",
    heading: "Kwaliteit en veiligheid van begeleiding",
    intro:
      "Kwaliteit begint bij zorgvuldig begeleiden en samen kijken wat helpt. Hier vindt u onze bevestigde uitgangspunten, relevante landelijke normen en routes voor vragen, zorgen en klachten. Een landelijke norm is geen bewijs van een eigen certificering of beleidsdocument.",
    bodyTitle: "Doelen, voortgang en uw inbreng",
    paragraphs: [
      "Bij Zorgkompas werken jongeren van 12 tot 23 jaar met woon- of ambulante begeleiding aan persoonlijke doelen. Gentle Teaching en presentie geven richting: een betrouwbare relatie en aansluiten bij het dagelijks leven. Een mentor of persoonlijk begeleider is het vaste aanspreekpunt. We werken met een begeleidingsplan, evalueren de doelen en stemmen af met het betrokken netwerk waar dat passend en toegestaan is.",
      "Heb je vragen over de deskundigheid van de betrokken begeleiders of over onze kwaliteitsafspraken? Neem contact met ons op. Jongeren en hun omgeving moeten ook weten waar zij met onvrede en zorgen terechtkunnen. Daarom maken we de route naar klachten en onafhankelijke ondersteuning zichtbaar.",
    ],
    topicsTitle: "Deskundigheid, feedback en onafhankelijke hulp",
    topics: [
      {
        title: "Deskundigheid en kwaliteitsafspraken",
        text: "Binnen Zorgkompas Groep zijn een BIG-geregistreerde GZ-psycholoog en SKJ-geregistreerde medewerkers betrokken. Zowel het BIG-register als SKJ zijn persoonsgebonden beroepsregistraties, geen certificering van de organisatie als geheel.",
        href: "https://skjeugd.nl/professionals/",
        label: "Over het SKJ-register",
      },
      {
        title: "Jouw stem telt",
        text: "Bespreek wat goed gaat en wat beter kan. Een vraag of klacht verdient een zorgvuldige reactie.",
        href: "/klachten",
        label: "Klachten en feedback",
      },
      {
        title: "Onafhankelijke steun",
        text: "JeugdStem biedt jongeren, ouders en pleegouders gratis, onafhankelijke informatie, advies en ondersteuning bij vragen of klachten over jeugdhulp (telefoon 088 555 1000 en chat via jeugdstem.nl).",
        href: "https://jeugdstem.nl/",
        label: "Naar JeugdStem",
      },
    ],
  },
  "/werken-bij": {
    title: "Vacatures & MBO/HBO-stages | Zorgkompas Groep",
    description:
      "Vacatures: Gedragswetenschapper, Jeugdzorgwerker C en Jeugdzorgwerker D. Voor C is SKJ vereist. Bekijk ook onze MBO- en HBO-stages.",
    eyebrow: "Werken bij Zorgkompas",
    heading: "Vacatures & stages",
    intro:
      "Begeleid jongeren van 12 tot 23 jaar bij wonen of in hun eigen omgeving. Bekijk onze vacatures voor Gedragswetenschapper, Jeugdzorgwerker C en Jeugdzorgwerker D en onze MBO- en HBO-stageroutes.",
  },
  "/contact": {
    title: "Contact over jeugdzorg | Zorgkompas",
    description:
      "Bel, WhatsApp of mail Zorgkompas Groep voor een algemene vraag of overleg. Bekijk onze contactgegevens of maak een e-mailconcept dat u zelf verstuurt.",
    eyebrow: "Contact",
    heading: "Neem contact op met Zorgkompas Groep",
    intro:
      "Heeft u een vraag, wilt u overleggen of wilt u een jongere aanmelden? We denken graag met u mee. U kunt ons bellen, WhatsAppen of mailen.",
  },
  "/privacy": {
    title: "Privacy en veilig contact | Zorgkompas Groep",
    description:
      "Lees over veilig contact, persoonsgegevens, privacyrechten en websitefuncties bij Zorgkompas. Stuur bij een eerste vraag geen BSN, dossier of medische details.",
    eyebrow: "Privacy",
    heading: "Privacyverklaring",
    intro:
      "Wat mag u sturen, waarvoor worden gegevens gebruikt en waar stelt u een privacyvraag? Een eerste vraag vraagt niet om een volledig dossier. Deel alleen wat nodig is en bespreek vooraf hoe gevoelige informatie veilig wordt uitgewisseld.",
    bodyTitle: "Wie is verantwoordelijk en hoe bereikt u ons?",
    paragraphs: [
      "Zorgkompas Groep (KvK 95320938, AGB 98108646) is verantwoordelijk voor de verwerking van persoonsgegevens die bij de zorg en het contact met ons horen. U bereikt ons via info@zorgkompasgroep.nl of +31 6 14262385. Het bezoekadres is Dorpsstraat 86, 6909 AP Babberich, op afspraak.",
    ],
    topicsTitle: "Antwoorden op uw privacyvragen",
    topics: [
      {
        title: "Hoe neemt u veilig contact op?",
        text: "Houd uw eerste vraag kort. Stuur geen dossier, BSN of medische informatie via gewone e-mail of WhatsApp. Bespreek eerst welke informatie nodig is en hoe die veilig kan worden gedeeld. Het contactformulier maakt een e-mailconcept in uw eigen mailprogramma; u controleert en verstuurt dit zelf. Uw mailprovider verwerkt het verzonden bericht.",
      },
      {
        title: "Welke gegevens gebruiken we en waarom?",
        text: "Afhankelijk van de situatie verwerken wij naam, adres, woonplaats, contactgegevens, geboortedatum, informatie over de zorgvraag en begeleiding, gegevens van ouders, verzorgers of verwijzers en gegevens voor declaratie en financiering. We gebruiken deze gegevens voor zorg en begeleiding, contact en afstemming, administratie, wettelijke verplichtingen en kwaliteitsbewaking. Vraag ons welke verwerking en juridische grondslag voor uw situatie gelden.",
      },
      {
        title: "Met wie delen we gegevens?",
        text: "Delen met anderen gebeurt wanneer dit nodig is voor de uitvoering van zorg, op basis van een wettelijke verplichting of met toestemming. Met verwerkers die in onze opdracht werken, worden afspraken over gegevensbescherming gemaakt. Vraag ons welke ontvangers en afspraken in uw situatie gelden; betrokkenheid van ouders of het netwerk betekent niet automatisch toegang tot alle gegevens.",
      },
      {
        title: "Hoelang bewaren en hoe beschermen we gegevens?",
        text: "Gegevens worden niet langer bewaard dan nodig, met inachtneming van de wettelijke regels voor het betreffende dossier. Welke bewaartermijn in uw situatie geldt, kunt u bij ons opvragen. Wij nemen technische en organisatorische maatregelen om gegevens te beschermen. Medewerkers zijn gebonden aan geheimhouding.",
      },
      {
        title: "Welke privacyrechten heeft u?",
        text: "U kunt een verzoek doen om inzage, correctie, verwijdering, beperking, overdracht of bezwaar. Of een recht in uw situatie volledig kan worden uitgevoerd, hangt ook af van toepasselijke wettelijke verplichtingen. Mail info@zorgkompasgroep.nl voor een privacyvraag, rechtenverzoek of probleemmelding. Geef uw vraag op hoofdlijnen en bespreek hoe noodzakelijke gegevens veilig kunnen worden gedeeld. Komt u er met ons niet uit, dan hebt u het recht om een klacht in te dienen bij de Autoriteit Persoonsgegevens.",
        href: "mailto:info@zorgkompasgroep.nl?subject=Privacyvraag",
        label: "Open een mailconcept voor een privacyvraag",
      },
      {
        title: "Wat doen de zoek-, lees- en assistentfuncties?",
        text: "De eigen zoekfunctie en FAQ-hulp verwerken zoekwoorden lokaal op uw toestel. De zoekwoorden worden niet naar een zoek- of AI-dienst gestuurd en worden door deze functies niet bewaard. De digitale AI-assistent werkt eveneens lokaal in uw browser met gecontroleerde informatie uit de websitekennisbank. Uw vraag wordt niet naar ChatGPT, OpenAI, Manus AI of een andere externe AI-dienst gestuurd. Om de chat tijdens het wisselen van pagina’s binnen dezelfde browsersessie te behouden, kan de assistent vragen en antwoorden tijdelijk in de sessieopslag van uw browser bewaren. U kunt deze chatsessie wissen met de resetknop of door uw browsersessie te beëindigen. Deel geen naam, BSN, dossierinformatie, medische informatie of andere persoonlijke zorggegevens in de zoekfunctie of AI-assistent. Automatische herkenning van gevoelige informatie is geen garantie; deel daarom zelf geen gevoelige gegevens. Leesinstellingen worden alleen in werkgeheugen bewaard tot herladen. Voorlezen gebruikt uitsluitend een beschikbare lokale Nederlandse toestelstem en leest geen formulierinvoer. De werking van een stem kan per browser en toestel verschillen.",
      },
      {
        title: "Gebruikt de website bezoekersstatistieken?",
        text: "Het hostingplatform kan technische gegevens, technische foutmeldingen en bezoekersstatistieken verwerken. Deze platformverwerking staat los van de lokale verwerking door onze eigen zoek-, lees-, FAQ- en assistentfuncties. De precieze gegevens, grondslag, bewaartermijn en eventuele cookies of vergelijkbare technieken zijn afhankelijk van de actuele platformconfiguratie. Vraag ons via info@zorgkompasgroep.nl naar de actuele informatie. Gebruik dit adres ook voor een andere privacyvraag.",
      },
      {
        title: "Wat gebeurt er bij externe links?",
        text: "WhatsApp en LinkedIn zijn externe diensten met eigen privacyregels. Ook bij een klik naar een andere website gelden de voorwaarden en privacyregels van die dienst. Gebruik deze externe kanalen niet om een dossier, BSN of medische informatie te delen.",
      },
    ],
    sources: [
      {
        label: "Uw privacyrechten — Autoriteit Persoonsgegevens",
        href: "https://www.autoriteitpersoonsgegevens.nl/",
      },
    ],
  },
  "/klachten": {
    title: "Klachten en onafhankelijke steun | Zorgkompas Groep",
    description:
      "Niet tevreden over onze begeleiding? Lees over klachten bij jeugdhulp en Wmo-ondersteuning, onafhankelijke steun en bezwaar tegen gemeentelijke besluiten.",
    eyebrow: "Klachten & feedback",
    heading: "Een klacht over Zorgkompas? Dit kunt u doen.",
    intro:
      "U kunt met ons bespreken wat niet goed voelt, maar hoeft dat niet eerst te doen om onafhankelijke hulp te vragen. Een klacht over onze begeleiding en bezwaar tegen een gemeentelijk besluit hebben verschillende routes.",
    bodyTitle: "Intern bespreken is vrijwillig",
    paragraphs: [
      "U kunt uw zorg bespreken met uw begeleider of rechtstreeks contact opnemen via info@zorgkompasgroep.nl of +31 6 14262385. U kunt ook vragen naar de directie. Een gesprek met ons is een mogelijkheid, geen verplichte eerste stap voor een rechtstreeks toegankelijke externe klachtenroute. Deel geen dossier, BSN of medische informatie via gewone e-mail of WhatsApp.",
      "Weet u niet welke regeling voor uw begeleiding geldt? Vraag om de actuele klachtenregeling, de bevoegde klachtbehandelaar of commissie, de manier van indienen, termijnen en vervolgmogelijkheden. Klachtenportaal Zorg (KPZ) publiceert afzonderlijke regelingen voor Jeugdwet en Wmo, maar de toepasselijke procedure voor Zorgkompas moet blijken uit de actuele aansluiting en regeling. Een verwijzing of logo bewijst die aansluiting niet. Navragen bij KPZ kan via 0228 322205 of info@klachtenportaalzorg.nl.",
      "De Wet kwaliteit, klachten en geschillen zorg (Wkkgz) is niet automatisch de klachtenroute voor jeugdhulp of ondersteuning via de Wet maatschappelijke ondersteuning (Wmo). Een algemene verwijzing naar een Wkkgz-geschilleninstantie volstaat daarvoor niet. De route hangt af van de begeleiding en toepasselijke regeling, niet alleen van uw leeftijd.",
    ],
    topicsTitle: "Welke route past bij uw klacht?",
    topics: [
      {
        title: "Over onze begeleiding via de Jeugdwet",
        text: "Een klacht over jeugdhulp kan rechtstreeks naar de bevoegde onafhankelijke klachtencommissie. Een intern gesprek of bemiddeling is niet verplicht. JeugdStem is geen klachtencommissie, maar biedt jongeren, ouders, pleegouders en verzorgers gratis onafhankelijke hulp bij rechten, het vinden van de juiste route en het schrijven van een klacht. U kunt rechtstreeks bellen met 088 555 1000 of chatten via jeugdstem.nl; toestemming van Zorgkompas is niet nodig.",
        href: "https://jeugdstem.nl/contact/ik-heb-een-klacht",
        label: "Vraag hulp bij JeugdStem",
      },
      {
        title: "Over onze begeleiding via de Wmo",
        text: "Voor Wmo-ondersteuning geldt de klachtenregeling die bij de voorziening en gemeentelijke afspraken hoort. Vraag ons om de regeling en de klachtbehandelaar. Onafhankelijke cliëntondersteuning van de gemeente kan helpen. De link opent een mailconcept dat u zelf verstuurt: hiermee vraagt u de regeling aan en dient u nog geen klacht in.",
        href: "mailto:info@zorgkompasgroep.nl?subject=Wmo-klachtenregeling",
        label: "Open een mailconcept om de Wmo-regeling aan te vragen",
      },
      {
        title: "Over een besluit van de gemeente",
        text: "Niet eens met een besluit over jeugdhulp of Wmo, bijvoorbeeld een afwijzing of het aantal uren? Volg de bezwaarclausule en termijn in het gemeentelijke besluit. Een klacht bij Zorgkompas vervangt dit bezwaar niet.",
        href: "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/zorg-en-ondersteuning-thuis/bezwaar-beslissing-wmo-2015",
        label: "Over bezwaar bij Wmo",
      },
    ],
    sources: [
      {
        label: "Jeugdstem — onafhankelijke vertrouwenspersonen (088 555 1000)",
        href: "https://jeugdstem.nl/",
      },
      {
        label: "Klacht over jeugdhulp — Rijksoverheid",
        href: "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/jeugdhulp/jeugdhulp-klacht",
      },
      {
        label: "Regelingen Jeugdwet en Wmo — Klachtenportaal Zorg",
        href: "https://klachtenportaalzorg.nl/documenten-kpz/",
      },
    ],
  },
  "/toegankelijkheid": {
    title: "Toegankelijkheid van deze website | Zorgkompas Groep",
    description:
      "Hulp bij lezen, voorlezen, zoeken en bedienen van de website. Meld een probleem via info@zorgkompasgroep.nl. Geen formele WCAG-conformiteitsclaim.",
    eyebrow: "Toegankelijkheid",
    heading: "Toegankelijkheid van deze website",
    intro:
      "Iedereen moet de weg kunnen vinden. Hier leest u hoe u de website kunt gebruiken. Lukt lezen of bedienen niet? Mail info@zorgkompasgroep.nl met de pagina en het probleem, zonder medische informatie.",
    bodyTitle: "Hulp vragen en toegankelijkheidsstatus",
    paragraphs: [
      "U kunt een probleem melden via info@zorgkompasgroep.nl. Vermeld de pagina, wat u wilde doen en wat er niet lukte. Geef eventueel aan welke uitleg u nodig hebt. De meldlink hieronder opent een mailconcept in uw eigen mailprogramma; u verstuurt dit zelf. Zonder ingestelde mailapp kunt u het adres gebruiken in uw eigen e-maildienst.",
      "De website heeft hulpmiddelen voor lezen, voorlezen en informatie vinden. Wij hanteren WCAG 2.2 AA als toegankelijkheidsdoel en werken doorlopend aan duidelijke koppen, beschrijvende links, toetsenbordbediening, bruikbaarheid op mobiel en ondersteuning voor verminderde beweging. Er is nog geen volledige onafhankelijke WCAG-audit uitgevoerd en we claimen geen formele conformiteitsstatus of certificering. Meld het als een onderdeel niet bruikbaar is, zodat we het probleem kunnen onderzoeken en kunnen bespreken hoe u de informatie kunt krijgen.",
    ],
    topicsTitle: "Hulp bij het gebruiken van de website",
    topics: [
      {
        title: "Toetsenbord",
        text: "Gebruik Tab om links en knoppen te bereiken. Bovenaan staat een link om rechtstreeks naar de inhoud te gaan.",
      },
      {
        title: "Leesbaarheid",
        text: "Gebruik ‘Leesstand’ onder het menu voor grotere tekst, meer regelafstand of extra contrast. Met ‘Herstellen’ zet u alles terug. De instellingen gelden tot u de website herlaadt. Ook browserzoom blijft bruikbaar.",
      },
      {
        title: "Voorlezen",
        text: "Open ‘Lees voor’ onder het menu. Kies een snelheid en start het voorlezen van de openbare hoofdtekst. Pauzeren, hervatten en stoppen zijn beschikbaar; bij een andere pagina stopt het voorlezen. Alleen een lokale Nederlandse toestelstem wordt gebruikt. Ontbreekt die, dan volgt een melding. Geen automatische audio of voorlezen van ingevulde velden.",
      },
      {
        title: "Informatie vinden",
        text: "Via ‘Zoeken’ zoekt u in de informatiepagina’s en bestaande veelgestelde vragen. De resultaten verwijzen naar website-informatie; dit is geen AI-chat of persoonlijk zorgadvies. Het Kennisplein groepeert onderwerpen en biedt de factsheet.",
        href: "/zoeken",
        label: "Zoek informatie",
      },
      {
        title: "Een andere taal",
        text: "U kunt zelf de vertaalfunctie van uw browser gebruiken als die beschikbaar is. Dit is geen door Zorgkompas gecontroleerde vertaling en kan fouten bevatten. Vraag ons om uitleg bij twijfel; baseer zorgafspraken niet uitsluitend op een automatische vertaling.",
      },
      {
        title: "Probleem melden",
        text: "Vermeld de pagina en wat er niet werkt. Deel geen medische informatie. De link opent een mailconcept dat u zelf controleert en verstuurt; de website verzendt geen melding automatisch.",
        href: "mailto:info@zorgkompasgroep.nl?subject=Toegankelijkheid%20website",
        label: "Open een mailconcept voor een melding",
      },
    ],
  },
  ...knowledgePages,
  "/18-jaar-en-dan": {
    ...knowledgePages["/18-jaar-en-dan"],
    title: "18 jaar, en dan? Je volgende stap | Zorgkompas Groep",
    description:
      "Bereid samen je stap naar 18 jaar voor: toekomstplan, wonen, school, werk, geld, DigiD, zorgverzekering en vervolgondersteuning. Met officiële bronnen.",
    heading: "18 jaar, en dan? Samen je volgende stap voorbereiden",
    intro:
      "Je hoeft niet ineens alles alleen te kunnen. Kijk samen vooruit: wat wil jij, welke steun blijft nodig en wie helpt regelen? Deze gids geeft landelijke uitleg; onze doelgroep 12–23 is geen garantie op voortzetting van zorg of financiering.",
  },
  "/kennisplein": {
    ...knowledgePages["/kennisplein"],
    title: "Kennisplein | Jeugdzorg, opvoeding en ondersteuning – Zorgkompas Groep",
    description:
      "Betrouwbare informatie en hulporganisaties over jeugdzorg, opvoeding, mentale gezondheid, veiligheid en welzijn bij Zorgkompas Groep.",
    heading: "Kennis delen. Samen sterker.",
    intro:
      "Een verzameling betrouwbare informatiebronnen, organisaties en hulpmiddelen rondom jeugdzorg, opvoeding, ontwikkeling en welzijn.",
  },
  "/informatie-documenten": {
    title: "Informatie & documenten | Zorgkompas Groep",
    description:
      "Betrouwbare informatie voor jongeren, ouders en familie over jeugdhulp, rechten, veiligheid, privacy en ondersteuning. Bekijk Zorgkompas-documenten.",
    eyebrow: "Informatie & documenten",
    heading: "Informatie & documenten",
    intro:
      "Een overzichtelijke wegwijzer naar betrouwbare informatie van onafhankelijke organisaties, officiële instanties en Zorgkompas Groep.",
  },
  "/zoeken": {
    title: "Zoek informatie op de website | Zorgkompas Groep",
    description:
      "Zoek in de website-informatie en bestaande veelgestelde vragen van Zorgkompas: wonen, begeleiding, aanmelden, 18 jaar, team en stages. Geen AI-chat.",
    eyebrow: "Zoek informatie",
    heading: "Zoek informatie over Zorgkompas",
    intro:
      "Zoek in onze informatiepagina’s en bestaande veelgestelde vragen. Je vindt links naar uitleg op deze website, geen AI-antwoord of persoonlijk zorgadvies. Gebruik algemene zoekwoorden en vul geen persoonlijke zorggegevens in.",
  },
  ...experiencePages,
  "/404": {
    title: "Pagina niet gevonden | Zorgkompas Groep",
    description:
      "Deze pagina bestaat niet. Ga naar het zorgaanbod of neem contact op met Zorgkompas Groep.",
    eyebrow: "Pagina niet gevonden",
    heading: "Deze richting loopt even dood.",
    intro:
      "De pagina is verplaatst of het adres klopt niet. Via het zorgaanbod of de homepage vind je de weg terug.",
  },
};

for (const category of knowledgeDirectoryCategories) {
  pages[`/kennisplein/${category.id}`] = {
    ...pages["/kennisplein"],
    title: `${category.title} | Kennisplein | Zorgkompas Groep`,
    description: category.description,
    eyebrow: "Kennisplein",
    heading: category.title,
    intro: category.description,
  };
}

// Categorie-detailpagina's zijn aanvullende kennispleinroutes. Het bestaande
// publieke routecontract blijft bewust stabiel voor de hoofdsite en sitemap.
export const publicPaths = Object.keys(pages).filter(
  path => path !== "/404" && !path.startsWith("/kennisplein/categorie-")
);

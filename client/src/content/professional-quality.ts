import { downloads } from "./downloads";
import { firstContactNote, safeContactNote } from "./contact";

/** Landelijke bronnen zijn normuitleg, geen bewijs van Zorgkompasbeleid. */
export const professionalQualitySources = {
  jij: {
    label: "JIJ-kader 2026 — Inspectie Gezondheidszorg en Jeugd",
    href: "https://www.igj.nl/documenten/2021/01/05/het-jij-kader",
  },
  meldcode: {
    label: "De meldcode en het afwegingskader — Rijksoverheid",
    href: "https://www.rijksoverheid.nl/themas/recht-veiligheid-en-defensie/huiselijk-geweld/meldcode",
  },
  meldcodeToezicht: {
    label: "Toezicht op de meldcode — Inspectie Gezondheidszorg en Jeugd",
    href: "https://www.igj.nl/onderwerpen/themas-in-het-toezicht/meldcode-geweld-en-mishandeling",
  },
  toegang: {
    label: "Jeugdhulp regelen — Regelhulp/VWS",
    href: "https://www.regelhulp.nl/onderwerpen/wetten-regels/jeugdwet/jeugdhulp-regelen",
  },
  achttien: {
    label: "Van jeugdhulp naar 18+ — Regelhulp/VWS",
    href: "https://www.regelhulp.nl/onderwerpen/zorg-organiseren/van-jeugd-naar-18/vanuit-de-jeugdwet",
  },
} as const;

/** Alleen verwijzen naar een werkelijk bestaand document uit de downloadcatalogus. */
export const downloadFactsheet = downloads.find(
  document => document.id === "aanmeldfactsheet"
);

export const professionalsContent = {
  overviewLabel: "Snel naar het onderwerp",
  overview: [
    { id: "professionals-aanbod", label: "Zorgaanbod" },
    { id: "professionals-passendheid", label: "Doelgroep & passendheid" },
    { id: "professionals-aanmelden", label: "Aanmelden & samenwerken" },
    { id: "professionals-financiering", label: "Financiering & kwaliteit" },
    { id: "professionals-contact", label: "Contact" },
    { id: "suitability-check", label: "Interactieve eerste indicatie", icon: "clipboard-check" },
  ],
  offer: {
    heading: "Ons zorgaanbod",
    intro:
      "Kleinschalige begeleiding voor jongeren van 12 tot 23 jaar. We bespreken per hulpvraag welke ondersteuning en omgeving aansluiten.",
    items: [
      {
        label: "Wonen",
        title: "Wonen met 24-uursbegeleiding",
        text: "Kleinschalige woonbegeleiding op De Linde in Babberich en De Eik in Arnhem. We ondersteunen bij het dagelijks leven en persoonlijke ontwikkeling. ’s Nachts is er een slaapdienst; dit is geen wakende nachtdienst.",
        href: "/24-uursbegeleiding",
        linkLabel: "Meer over wonen met begeleiding",
      },
      {
        label: "In de eigen omgeving",
        title: "Ambulante begeleiding",
        text: "Begeleiding in de eigen omgeving, gericht op structuur, praktische vaardigheden, persoonlijke doelen en zelfstandigheid. Het werkgebied is Arnhem, Zevenaar en omgeving; de concrete mogelijkheden stemmen we per hulpvraag af.",
        href: "/ambulante-begeleiding",
        linkLabel: "Meer over ambulante begeleiding",
      },
      {
        label: "De Linde",
        title: "Eén crisiskamer",
        text: "Zorgkompas Groep beschikt over precies één afzonderlijke crisiskamer op locatie De Linde. Informeer rechtstreeks naar de actuele mogelijkheden.",
        note: "Gemeenten en verwijzers kunnen rechtstreeks contact opnemen. Plaatsing is afhankelijk van de hulpvraag, passendheid en actuele beschikbaarheid.",
        href: "/contact#contact-vraag",
        linkLabel: "Informeer naar crisisplaatsing",
      },
    ],
  },
  suitability: {
    eyebrow: "Doelgroep en passendheid",
    heading: "Samen bekijken wat aansluit",
    intro:
      "Het aanbod is gericht op jongeren van 12 tot 23 jaar. In een eerste overleg kijken we samen met de jongere en betrokkenen naar de hulpvraag en de ondersteuning die nodig is.",
    items: [
      "De hulpvraag en ondersteuningsbehoefte.",
      "De benodigde intensiteit van begeleiding.",
      "De woonomgeving en veiligheid.",
      "Daginvulling en persoonlijke ontwikkeling.",
      "De wensen van de jongere en betrokkenen.",
    ],
    note:
      "Leeftijd en aanbod zijn het vertrekpunt. Een eerste overleg is geen toelatingsbesluit en bevat geen toezegging over plaatsing.",
  },
  policy: {
    eyebrow: "Officieel beleid vanuit de Jeugdwet",
    heading: "In- en exclusiebeleid Jeugdwet",
    intro:
      "Zorgkompas hanteert in- en exclusiecriteria voor de zorg die vanuit de Jeugdwet wordt geleverd. Op basis van deze criteria bespreken we of wij de benodigde zorg en begeleiding kunnen bieden.",
    doelgroep:
      "Zorgkompas is er voor jongeren met verstandelijke, psychische en/of sociale problematiek die baat hebben bij individuele begeleiding en beschermd wonen. Het vergroten van zelfstandigheid, zelfontplooiing en eigen regie staat centraal. Passende dagbesteding is noodzakelijk. De doelgroep is voornamelijk 12 tot 23 jaar.",
    context:
      "Zorgkompas biedt geen behandeling, maar werkt nauw samen met behandelaars. Bij psychiatrische problematiek is een succesvol doorlopen behandeltraject belangrijk, of behandelaars moeten beschermd wonen met ambulante behandeling haalbaar achten. De locatie heeft een open en vrijwillig karakter; motivatie is daarom noodzakelijk. Bij verminderde motivatie kan een dwingend kader, zoals (jeugd)reclassering, plaatsing alsnog bespreekbaar maken. Voor iedere jongere wordt een individueel begeleidingstraject opgesteld.",
    inclusion: {
      title: "Inclusiecriteria",
      intro: "Zorgkompas kan zorg bieden aan jongeren vanaf 12 jaar met:",
      items: [
        "Psychische en/of psychiatrische problemen",
        "Zwakbegaafdheid of een licht verstandelijke beperking",
        "Gedragsproblemen",
        "(Psycho)sociale problemen",
        "Jeugdreclassering",
      ],
      conditionLabel: "Voorwaarde voor plaatsing",
      condition:
        "Een geldige Jeugdwet-indicatie, waarbij de datum van herindicatie niet binnen zes maanden na plaatsing ligt.",
    },
    exclusion: {
      title: "Exclusiecriteria",
      intro: "Zorgkompas kan geen zorg bieden aan:",
      items: [
        "Jongeren jonger dan 12 jaar.",
        "Jongeren met structureel onvoldoende motivatie voor begeleiding, waardoor begeleiding niet uitvoerbaar is.",
        "Jongeren met ernstige psychiatrische problematiek, waarbij sprake is van acute ontregeling of een noodzaak tot klinische behandeling binnen de GGZ.",
        "Jongeren met ernstige agressieproblematiek en/of seksueel grensoverschrijdend gedrag waarbij de veiligheid van medebewoners of begeleiding niet kan worden gewaarborgd.",
        "Jongeren met ernstige verslavingsproblematiek waarbij middelengebruik leidend is in het dagelijks functioneren.",
        "Jongeren met ernstige lichamelijke beperkingen waarvoor intensieve persoonlijke verzorging of verpleegkundige handelingen noodzakelijk zijn.",
        "Jongeren met structureel crimineel gedrag of een netwerk dat aantoonbaar overlast of onveiligheid veroorzaakt op of rond de woonlocatie.",
        "Jongeren met een behoefte aan 24-uurs of zeer intensieve individuele begeleiding die de reguliere begeleidingsmogelijkheden van Zorgkompas overstijgt.",
        "Jongeren met actief suïcidaal gedrag en/of ernstige automutilatie waarbij crisisinterventie of intensieve monitoring noodzakelijk is.",
        "Jongeren met problematische schulden die geen hulp accepteren in de vorm van budgetbeheer, bewindvoering of schuldhulpverlening.",
      ],
    },
  },
  admission: {
    eyebrow: "Aanmelden en samenwerken",
    heading: "In drie stappen naar een vervolggesprek",
    intro:
      "We werken zorgvuldig samen met gemeenten, jeugdconsulenten, verwijzers en andere betrokken professionals.",
    steps: [
      {
        title: "Eerste overleg",
        text: "Bespreek de hulpvraag en de gewenste ondersteuning.",
      },
      {
        title: "Passendheid",
        text: "Bekijk samen of het aanbod aansluit bij de jongere en de situatie.",
      },
      {
        title: "Vervolgafspraken",
        text: "Stem begeleiding, financiering, benodigde documenten en een mogelijke start af.",
      },
    ],
    useful:
      "Voor een eerste overleg zijn de leeftijdsgroep, woonplaats, ondersteuningsvraag en reeds betrokken hulpverlening nuttig.",
    details: [
      {
        title: "Beoordeling",
        text: "In het eerste overleg bespreken we de hulpvraag, de benodigde begeleiding, de woonomgeving en veiligheid, daginvulling en de wensen van de jongere en betrokkenen.",
      },
      {
        title: "Vervolgafspraken",
        text: "Als de hulpvraag mogelijk aansluit, stemmen we samen af welke informatie nog nodig is en welke vervolgstappen passend zijn. Benodigde documenten en de financieringsroute worden vooraf besproken.",
      },
      {
        title: "Mogelijke plaatsing",
        text: "Een mogelijke plaatsing is afhankelijk van de hulpvraag, passendheid, financieringsroute en actuele beschikbaarheid. Een eerste gesprek geeft geen garantie op plaatsing.",
      },
    ],
    note:
      "Een eerste gesprek geeft geen garantie op plaatsing of financiering. Deel nog geen dossier, BSN of medische gegevens via gewone e-mail of WhatsApp.",
  },
  availability: {
    eyebrow: "Beschikbaarheid",
    heading: "Actuele mogelijkheden op aanvraag",
    intro:
      "De actuele beschikbaarheid wordt rechtstreeks per hulpvraag nagevraagd en afgestemd. Op deze pagina publiceren we geen aantallen, wachttijden of plaatsingstoezeggingen.",
    items: [
      { title: "De Linde", detail: "Babberich · wonen met 24-uursbegeleiding" },
      { title: "De Eik", detail: "Arnhem · wonen met begeleiding" },
      { title: "Ambulante begeleiding", detail: "Arnhem, Zevenaar en omgeving" },
      { title: "Crisiskamer", detail: "Één crisiskamer op De Linde" },
    ],
    status: "Actuele beschikbaarheid: op aanvraag.",
  },
  fundingQuality: {
    eyebrow: "Financiering en kwaliteit",
    heading: "Duidelijkheid over het vervolg",
    fundingTitle: "Financiering",
    fundingItems: [
      "Zorgkompas Groep heeft momenteel geen gemeentelijke contracten afgesloten.",
      "We staan open voor gesprekken over toekomstige samenwerkingsmogelijkheden.",
      "PGB-aanvragen worden individueel beoordeeld.",
      "Tarieven en productinformatie zijn op aanvraag beschikbaar.",
      "De financieringsroute wordt vooraf besproken.",
    ],
    qualityTitle: "Kwaliteit en organisatiegegevens",
    qualityText:
      "Binnen Zorgkompas Groep werken SKJ-geregistreerde medewerkers en is een GZ-psycholoog met BIG-registratie betrokken. Deze beroepsregistraties zijn persoonsgebonden en geen registratie van de organisatie als geheel.",
    registration: "KvK 95320938 · AGB 98108646",
    documentText:
      "De aanmeldfactsheet en bestaande openbare kwaliteitsinformatie zijn beschikbaar. Alleen daadwerkelijk beschikbare documenten worden aangeboden.",
  },
  contact: {
    eyebrow: "Contact en aanmelden",
    heading: "Bespreek de hulpvraag met ons",
    text:
      "Na het eerste overleg bespreken we samen de passendheid, benodigde begeleiding, financieringsroute en vervolgstappen. Afspraken worden vooraf helder afgestemd.",
    questionLabel: "Bespreek een hulpvraag",
    crisisLabel: "Informeer naar mogelijke plaatsing of crisisplaatsing",
    safety:
      "Deel cliëntdossiers, BSN-nummers en medische gegevens niet via gewone e-mail of WhatsApp. Bespreek eerst welke informatie nodig is en hoe die veilig kan worden gedeeld.",
  },
  faq: {
    eyebrow: "Veelgestelde vragen",
    heading: "Vragen van gemeenten en verwijzers",
    intro:
      "Hier vindt u praktische antwoorden over doelgroep, passendheid, aanmelden en het vervolg. Voor actuele mogelijkheden kunt u rechtstreeks contact opnemen.",
    items: [
      {
        question: "Voor welke leeftijdsgroep is Zorgkompas bedoeld?",
        answer: "Het aanbod richt zich op jongeren van 12 tot 23 jaar.",
      },
      {
        question: "Welke vormen van ondersteuning zijn er?",
        answer: "Zorgkompas biedt kleinschalige woonbegeleiding op De Linde in Babberich en De Eik in Arnhem, ambulante begeleiding in Arnhem, Zevenaar en omgeving en één crisiskamer op De Linde.",
      },
      {
        question: "Hoe wordt de passendheid beoordeeld?",
        answer: "In een eerste overleg bespreken we de hulpvraag, benodigde begeleidingsintensiteit, woonomgeving en veiligheid, daginvulling, persoonlijke ontwikkeling en de wensen van de jongere en betrokkenen.",
      },
      {
        question: "Is de interactieve passendheidscheck een toelatingsbesluit?",
        answer: "Nee. De check geeft alleen een eerste indicatie. De definitieve beoordeling blijft bij Zorgkompas en de uitkomst geeft geen garantie op plaatsing.",
      },
      {
        question: "Hoe start een aanmelding?",
        answer: "Begin met een eerste overleg over de hulpvraag en de gewenste ondersteuning. Daarna bespreekt u samen de passendheid en eventuele vervolgafspraken.",
      },
      {
        question: "Welke informatie is nuttig bij het eerste overleg?",
        answer: "De leeftijdsgroep, woonplaats, ondersteuningsvraag en reeds betrokken hulpverlening zijn nuttig. Deel geen dossier, BSN of medische gegevens via gewone e-mail of WhatsApp.",
      },
      {
        question: "Wat gebeurt er na het eerste overleg?",
        answer: "Als de hulpvraag mogelijk aansluit, stemmen we af welke informatie nog nodig is, welke begeleiding passend is en welke vervolgstappen kunnen worden besproken.",
      },
      {
        question: "Kan een plaatsing worden gegarandeerd?",
        answer: "Nee. Een mogelijke plaatsing hangt af van de hulpvraag, passendheid, financieringsroute en actuele beschikbaarheid.",
      },
      {
        question: "Hoe vraag ik de actuele beschikbaarheid op?",
        answer: "Neem rechtstreeks contact op met Zorgkompas. Actuele beschikbaarheid van De Linde, De Eik, ambulante begeleiding en de crisiskamer wordt uitsluitend op aanvraag afgestemd.",
      },
      {
        question: "Is er een crisiskamer beschikbaar?",
        answer: "Zorgkompas Groep beschikt over precies één afzonderlijke crisiskamer op De Linde. Informeer rechtstreeks naar de actuele mogelijkheden; plaatsing is niet automatisch gegarandeerd.",
      },
      {
        question: "Hoe wordt de financiering besproken?",
        answer: "De financieringsroute wordt vooraf besproken. Zorgkompas heeft momenteel geen gemeentelijke contracten; PGB-aanvragen worden individueel beoordeeld.",
      },
      {
        question: "Waar kan ik gevoelige cliëntinformatie veilig delen?",
        answer: "Gebruik gewone e-mail of WhatsApp niet voor dossiers, BSN-nummers of medische gegevens. Bespreek eerst met Zorgkompas welke informatie nodig is en hoe die veilig kan worden gedeeld.",
      },
    ],
  },
} as const;

export const qualityContent = {
  overviewLabel: "Op deze pagina",
  overview: [
    { id: "kwaliteit-uitgangspunten", label: "Onze uitgangspunten" },
    { id: "kwaliteit-jij", label: "Landelijk JIJ-kader" },
    { id: "kwaliteit-veiligheid", label: "Veiligheid & meldcode" },
    { id: "kwaliteit-leren", label: "Deskundigheid & leren" },
    { id: "kwaliteit-steun", label: "Klachten & steun" },
    { id: "kwaliteit-afspraken", label: "Actuele afspraken" },
  ],
  introduction: {
    eyebrow: "Kwaliteit in het dagelijks leven",
    heading: "Goede begeleiding begint met jou",
    text: "Je wilt weten wie naar je luistert, waar je aan werkt en wat je kunt doen als iets niet goed gaat. Hier lees je onze uitgangspunten én de landelijke normen die helpen om kwaliteit te bespreken.",
  },
  principles: {
    eyebrow: "Onze bevestigde uitgangspunten",
    heading: "Vertrouwen, eigen regie en samen vooruitkijken",
    items: [
      {
        title: "Een betrouwbare relatie",
        text: "Vanuit Gentle Teaching en de presentiebenadering nemen we tijd om je te leren kennen. Aandachtig luisteren, respectvol blijven als iets moeilijk is en aansluiten bij jouw dagelijks leven vormen de basis. Je hebt een mentor of persoonlijk begeleider als vast aanspreekpunt.",
      },
      {
        title: "Jouw doelen en jouw stem",
        text: "Wat gaat al goed? Wat wil jij leren? Persoonlijke doelen en passende ondersteuning geven richting. Dat kan gaan over dagritme, school of werk, koken, geldzaken of contact met anderen. Je mening telt bij de keuzes en je mag aangeven wat je prettig vindt en wat anders moet.",
      },
      {
        title: "Evalueren met je omgeving",
        text: "Bij evaluaties kijken we samen wat lukt, waar steun nodig blijft en welke doelen of afspraken moeten veranderen. Ouders, naasten en professionals kunnen meedenken waar dat passend en toegestaan is. Bespreek wanneer je evalueert en wat met wie mag worden gedeeld.",
      },
    ],
    workingLabel: "Zo werken we aan persoonlijke doelen",
    teamLabel: "Ons team en deskundigheid",
  },
  jij: {
    eyebrow: "Landelijk toezicht op jeugdhulp",
    heading: "Wat het JIJ-kader 2026 belangrijk vindt",
    intro:
      "De Inspectie Gezondheidszorg en Jeugd (IGJ) gebruikt het JIJ-kader 2026 om de kwaliteit van jeugdhulp te toetsen. Het geeft drie thema’s om naar goede hulp te kijken.",
    items: [
      {
        title: "Ontwikkelingsgerichte hulp",
        text: "Hulp sluit aan bij wensen, mogelijkheden en de omgeving van de jongere. Eigen regie, samen beslissen, een veilige zo thuis mogelijke omgeving, onderwijs en werken aan persoonlijke doelen horen daarbij.",
      },
      {
        title: "De kundige hulpverlener",
        text: "Hulpverleners hebben deskundigheid nodig die bij hun taken past. Samenwerken, zorgvuldig afwegen, reflecteren en blijven leren zijn onderdeel van professioneel handelen.",
      },
      {
        title: "Goed bestuur",
        text: "De organisatie moet duidelijke verantwoordelijkheden, passende voorwaarden voor goede hulp en zicht op kwaliteit en veiligheid hebben. Signalen en ervaringen moeten kunnen bijdragen aan verbetering.",
      },
    ],
    note: "Het JIJ-kader is een toezichtkader, geen keurmerk of certificaat. De uitleg hier bewijst niet dat Zorgkompas alle normen heeft aangetoond. Voor andere ondersteuningsroutes kunnen andere wettelijke kaders en toezichtafspraken gelden.",
    sourceLabel: "Lees het JIJ-kader bij de IGJ",
  },
  safety: {
    eyebrow: "Landelijke normen en gespreksonderwerpen",
    heading: "Veiligheid vraagt aandacht en duidelijke afwegingen",
    intro:
      "Zorgen over veiligheid vragen om zorgvuldig handelen en passende afspraken. De meldcode huiselijk geweld en kindermishandeling beschrijft hoe professionals signalen onderzoeken, bespreken en afwegen.",
    stepsTitle: "De vijf stappen van de meldcode",
    steps: [
      {
        title: "Signalen in kaart brengen",
        text: "Verzamel en leg relevante signalen vast.",
      },
      {
        title: "Overleggen",
        text: "Overleg met een collega en zo nodig met Veilig Thuis.",
      },
      {
        title: "In gesprek gaan",
        text: "Bespreek de signalen met betrokkenen, met aandacht voor veiligheid.",
      },
      {
        title: "Ernst en veiligheid wegen",
        text: "Gebruik het afwegingskader om de situatie en risico’s te beoordelen.",
      },
      {
        title: "Beslissen over hulp en melden",
        text: "Weeg af of passende hulp mogelijk is en of een melding bij Veilig Thuis nodig is.",
      },
    ],
    note: "Een signaal leidt niet automatisch tot een melding. Het afwegingskader is bepalend; acute of structurele onveiligheid of onvoldoende blijvend veilige hulp kan aanleiding zijn om te melden. Het is geen algemene automatische meldplicht en ook geen vrijbrief om onbeperkt gegevens te delen.",
    scopeNote:
      "Voor aanbieders waarop de landelijke verplichting van toepassing is, hoort een meldcode met afwegingskader beschikbaar te zijn en moeten professionals die kennen en gebruiken. Dit is normuitleg, niet de publicatie van een eigen Zorgkompas-procedure.",
    urgentNote:
      "Bij direct levensgevaar bel je 112. Gewone e-mail en WhatsApp zijn geen spoed- of dossierkanaal. Bespreek welke individuele afspraken over hulp vragen en bereikbaarheid bij jouw begeleiding horen.",
  },
  learning: {
    eyebrow: "Kwaliteit bespreekbaar maken",
    heading: "Deskundigheid, ervaringen en blijven verbeteren",
    intro:
      "Deze onderwerpen helpen om kwaliteits- en veiligheidsafspraken te toetsen en te bespreken. Welke eisen precies gelden, hangt af van de zorgvorm en de werkzaamheden. Het zijn geen claims over aanwezige protocollen, registraties of uitgevoerde audits.",
    items: [
      {
        title: "Leren van incidenten",
        text: "Bespreek hoe je een gebeurtenis of zorg meldt, wie deze beoordeelt en hoe betrokkenen horen wat ermee gebeurt. Leren betekent ook kijken welke verandering herhaling kan helpen voorkomen.",
      },
      {
        title: "Medicatie veilig gebruiken",
        text: "Als medicatie een rol speelt, moeten verantwoordelijkheden en veilige afspraken duidelijk zijn. Vraag wie wat doet rond gebruik, bewaren en eventuele ondersteuning. De toepasselijke normen, waaronder medicatieveiligheid in het JIJ-kader, zijn het uitgangspunt; dit is geen aanbod van medicatiehandelingen.",
      },
      {
        title: "VOG en passende deskundigheid",
        text: "Binnen Zorgkompas Groep zijn een BIG-geregistreerde GZ-psycholoog en SKJ-geregistreerde medewerkers betrokken. Vraag gerust welke VOG-eisen, opleiding en deskundigheid bij de betrokken werkzaamheden horen. Een SKJ-registratie is persoonsgebonden, niet een certificering van de organisatie; de vereiste registratie hangt af van de taken en ook de BIG-registratie geldt voor de betreffende professional.",
      },
      {
        title: "Tevredenheid en verbeteren",
        text: "Jouw ervaring helpt om te zien wat werkt en wat beter kan. Bespreek hoe feedback wordt verzameld, wie verbeterpunten oppakt en hoe je terughoort wat is aangepast. Er worden hier geen tevredenheidscijfers of vaste meetcyclus gepubliceerd.",
      },
    ],
    bigLabel: "Officiële uitleg over het BIG-register",
    bigHref: "https://www.bigregister.nl/",
    skjLabel: "Uitleg over het SKJ-register",
    skjHref: "https://skjeugd.nl/professionals/",
  },
  support: {
    eyebrow: "Je mag een vraag of klacht stellen",
    heading: "Als iets niet goed voelt, hoef je niet alleen te zoeken",
    items: [
      {
        title: "Bespreken of een klacht indienen",
        text: "Je kunt vertellen wat niet goed gaat aan je begeleider of contact opnemen met Zorgkompas. Een intern gesprek is geen verplichte eerste stap voor een rechtstreeks toegankelijke externe klachtenroute. Welke regeling geldt, hangt af van je begeleiding.",
        href: "/klachten",
        label: "Klachten en vervolgstappen",
      },
      {
        title: "JeugdStem bij jeugdhulp",
        text: "Jongeren, ouders en pleegouders kunnen rechtstreeks bij JeugdStem terecht voor gratis, onafhankelijke informatie, advies en ondersteuning bij vragen over rechten en klachten in de jeugdhulp (telefoon 088 555 1000 of via jeugdstem.nl). Daarvoor is geen toestemming van Zorgkompas nodig.",
        href: "https://jeugdstem.nl/",
        label: "Naar JeugdStem",
      },
      {
        title: "Onafhankelijk meedenken over je zorgroute",
        text: "Vraag de gemeente naar onafhankelijke cliëntondersteuning om je zorgvraag of toekomstplan voor te bereiden en je route te begrijpen. Een bezwaar tegen een gemeentelijk besluit is iets anders dan een klacht over begeleiding.",
        href: "/18-jaar-en-dan",
        label: "Hulp bij de overgang naar 18+",
      },
    ],
    logoNote:
      "Een logo van Klachtenportaal Zorg (KPZ) bewijst op zichzelf geen actuele aansluiting of toepasselijke klachtenregeling. Op de klachtenpagina lees je hoe je de juiste regeling kunt opvragen.",
  },
  transparency: {
    eyebrow: "Duidelijkheid over eigen documenten",
    heading: "Vraag naar de actuele afspraken voor jouw begeleiding",
    text: "Op deze website zijn nog geen eigen, gedateerde kwaliteits- en veiligheidsprocedures gepubliceerd. Vraag naar de actuele kwaliteits-, veiligheids-, meldcode-, incident-, medicatie-, VOG-/scholings- en klachtenafspraken die op jouw begeleiding van toepassing zijn.",
    next: "Vraag ook wie verantwoordelijk is, hoe je een vraag of melding doet en hoe je terugkoppeling krijgt. De landelijke bronnen op deze pagina geven normen, maar vervangen deze eigen afspraken niet.",
    label: "Open mailconcept over kwaliteitsafspraken",
    subject: "Vraag over kwaliteitsafspraken — Zorgkompas Groep",
    body: "Graag ontvang ik uitleg over de actuele kwaliteits- en veiligheidsafspraken en de toepasselijke klachtenregeling. Hoe kan ik deze opvragen en met wie kan ik mijn vragen bespreken?",
    mailNote:
      "Deze link opent alleen een e-mailconcept. Je controleert en verstuurt het zelf; de website bevestigt geen ontvangst.",
    safeNote: safeContactNote,
    contactLabel: "Alle contactmogelijkheden",
    professionalLabel: "Informatie voor gemeenten en verwijzers",
  },
} as const;

/** Verzamel gepubliceerde tekst, geen URL's/IDs of technische sleutels. */
function searchableText(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(searchableText);
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, text]) =>
      ["id", "href", "subject", "body", "skjHref", "bigHref"].includes(key)
        ? []
        : searchableText(text)
    );
  }
  return [];
}

/** Main voegt dit per route toe aan de bestaande gedeelde lokale zoekindex. */
export const extraProfessionalQualitySearchText: Record<string, string> = {
  "/voor-verwijzers": [
    ...searchableText(professionalsContent),
    ...searchableText(downloads),
    professionalQualitySources.toegang.label,
    professionalQualitySources.achttien.label,
    "De Linde Babberich 6 kamers in totaal 3 kamers op de begane grond 3 studio’s op de eerste verdieping",
    "De Eik Arnhem 3 kamers waaronder 1 zelfstandige studio met een eigen badkamer en toilet",
    "KvK 95320938 AGB 98108646 Dorpsstraat 86 6909 AP Babberich bezoek op afspraak",
  ].join(" "),

};

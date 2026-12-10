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
    { id: "professionals-aanbod", label: "Aanbod & matching" },
    { id: "professionals-crisiskamer", label: "Crisiskamer De Linde" },
    { id: "professionals-voorbereiden", label: "Eerste overleg" },
    { id: "professionals-voor-start", label: "Vóór de start" },
    { id: "professionals-plan", label: "Plan & netwerk" },
    { id: "professionals-financiering", label: "Financiering" },
    { id: "professionals-documenten", label: "Gegevens & downloads" },
  ],
  introduction: {
    eyebrow: "Voor gemeenten en verwijzers",
    heading: "Van hulpvraag naar passende begeleiding",
    text: "Voor jeugdconsulenten, verwijzers, gecertificeerde instellingen en gedragswetenschappers. Hier vindt u ons aanbod en de onderwerpen die helpen om samen met de jongere een vervolgstap te bepalen.",
  },
  offer: {
    heading: "Twee vormen van begeleiding, één persoonlijk vertrekpunt",
    intro:
      "Zorgkompas Groep begeleidt jongeren van 12 tot 23 jaar. Wat de jongere nodig heeft bij wonen en in het dagelijks leven bepaalt welke vorm we samen verkennen.",
    items: [
      {
        label: "Wonen op locatie",
        title: "Wonen met 24-uursbegeleiding",
        text: "Kleinschalig wonen in De Linde in Babberich, Gelderland (6 kamers: 3 kamers beneden en 3 studio’s boven) of De Eik in Arnhem. Begeleiding bij het dagelijks leven en persoonlijke doelen; ’s nachts is er een slaapdienst. Dit is geen wakende nachtdienst.",
        next: "Bespreek met ons welke ondersteuning, ook in de nacht, bij de concrete woonplek past.",
        href: "/24-uursbegeleiding",
        linkLabel: "Lees over wonen met begeleiding",
      },
      {
        label: "In de eigen omgeving",
        title: "Ambulante begeleiding",
        text: "Ondersteuning bijvoorbeeld thuis of in de wijk. Jongeren oefenen met structuur, afspraken, praktische vaardigheden en meer zelfstandigheid in hun eigen dagelijks leven.",
        next: "Stem met ons de inzet, frequentie, duur en bereikbaarheid af. De slaapdienst bij wonen zegt niets over ambulante bereikbaarheid.",
        href: "/ambulante-begeleiding",
        linkLabel: "Lees over ambulante begeleiding",
      },
    ],
    locationNote:
      "De studio is één van de 3 kamers van De Eik, niet een extra kamer of afzonderlijk zorgproduct. Kamergetallen beschrijven de indeling, niet de actuele beschikbaarheid.",
    matching: {
      title: "Een passende match gaat verder dan een woonruimte",
      text: "We verkennen wat de jongere zelf wil, wat al goed gaat en waar ondersteuning nodig is. Bespreek met ons de benodigde nabijheid en intensiteit van begeleiding, daginvulling, woonomgeving en de rol van bestaande hulp. Zo wordt duidelijk of ons aanbod aansluit of dat aanvullende of andere ondersteuning nodig is.",
      note: "De leeftijdsgroep en het aanbod zijn het vertrekpunt; een eerste overleg is geen toelatingsbesluit. Specifieke passendheidsgrenzen en actuele mogelijkheden worden in het overleg afgestemd.",
      linkLabel: "Vergelijk de woonlocaties",
    },
  },
  crisisRoom: {
    eyebrow: "Tijdelijke opvang bij een crisissituatie",
    heading: "Eén afzonderlijke crisiskamer op De Linde",
    text: "Zorgkompas Groep beschikt op locatie De Linde over één afzonderlijke crisiskamer. Deze kan worden ingezet voor jongeren die zich in een acute crisissituatie bevinden of tijdelijk een veilige opvangplek nodig hebben na een crisis. Gemeenten en verwijzers kunnen rechtstreeks contact opnemen om de mogelijkheden voor een crisisplaatsing te bespreken.",
    note: "Plaatsing hangt af van de hulpvraag, passendheid en actuele beschikbaarheid. Een contactmoment geeft geen garantie op directe plaatsing.",
    linkLabel: "Informeer naar crisisplaatsing",
    href: "/contact#contact-vraag",
  },
  preparation: {
    eyebrow: "Een korte eerste verkenning",
    heading: "Wat helpt bij het eerste overleg?",
    intro:
      "U kunt een korte hoofdlijn voorbereiden. Het gaat eerst om de begeleidingsvraag, niet om het overdragen van een dossier.",
    items: [
      "De leeftijdsgroep en betrokken gemeente, zonder naam of geboortedatum van de jongere.",
      "Gaat het om wonen of begeleiding in de eigen omgeving? Wat wil de jongere kunnen of veranderen?",
      "Welke steun is op hoofdlijnen nodig en welke ondersteuning is al betrokken?",
      "Wie denkt mee: jongere, ouders of naasten, gemeente, verwijzer en andere professionals?",
      "Welke vervolgstap zoekt u: oriënterend overleg, kennismaking of nadere afstemming?",
    ],
    steps: [
      {
        title: "Eerst overleggen",
        text: "Deel de algemene vraag en bespreek of ons aanbod een zinvolle richting is. Spreek af wie contact houdt over het vervolg.",
      },
      {
        title: "Kennismaking voorbereiden",
        text: "Spreek af wie met de jongere deelneemt, welke vragen worden besproken en welke aanvullende informatie werkelijk nodig is.",
      },
      {
        title: "De mogelijke start afstemmen",
        text: "Bespreek vóór een mogelijke start wat passend is, welke begeleiding nodig is, welke mogelijkheden er zijn en welke financierings- en informatieafspraken gelden.",
      },
    ],
    linkLabel: "Lees de aanmeldstappen",
  },
  contact: {
    eyebrow: "Eerste overleg",
    title: "Bespreek de hoofdlijn met ons",
    text: "Gebruik het algemene contactadres voor een eerste vraag. Spreek in het overleg af wie het vervolg coördineert; er wordt hier geen afzonderlijke verwijzerscontactpersoon toegezegd.",
    label: "Mail ons",
    subject: "Eerste overleg verwijzer — Zorgkompas Groep",
    body: "Wilt u met mij afstemmen wat een passende vervolgstap is voor wonen of ambulante begeleiding? Het onderwerp is:\n\n",
    mailNote:
      "Bij ‘Mail ons’ opent uw eigen mailapp. U controleert en verstuurt uw bericht zelf. De website verstuurt niets en bevestigt geen ontvangst.",
    safeNote: safeContactNote,
    safeNext:
      "Bespreek eerst welke informatie nodig is en hoe u die veilig kunt delen.",
    firstNote: firstContactNote,
    fallback: "Opent uw mailapp niet? Gebruik dit e-mailadres:",
    callLabel: "Bel ons",
    contactLabel: "Alle contactmogelijkheden",
  },
  beforeStart: {
    eyebrow: "Van verkenning naar afspraken",
    heading: "Dit moet vóór de start duidelijk zijn",
    intro:
      "Bespreek deze onderwerpen samen. Een verwijzing of een beschikbare kamer vervangt niet de afstemming over passende begeleiding.",
    items: [
      {
        title: "Begeleiding en praktische afspraken",
        text: "Welke inzet en ondersteuning zijn nodig? Bespreek daginvulling, woon- of contactafspraken, de slaapdienst bij wonen en hoe de jongere hulp vraagt. Spreek ook het aanspreekpunt, vervanging en bereikbaarheid af.",
      },
      {
        title: "Kennismaking en besluitvorming",
        text: "Wie neemt deel en wie mag over de hulp beslissen? Houd rekening met leeftijd, gezag of vertegenwoordiging, de wensen van de jongere en de benodigde toestemming.",
      },
      {
        title: "Informatie en samenwerking",
        text: "Welke samenvatting of documenten zijn noodzakelijk, met wie mag informatie worden gedeeld en via welke afgesproken veilige route? Een gewone e-mail of WhatsApp is geen dossierkanaal.",
      },
      {
        title: "Toegang, levering en start",
        text: "Welke gemeente of verwijzer is betrokken? Welke verwijzing, toestemming of beschikking en leveringsafspraken zijn nodig? Bespreek eerst of Zorgkompas binnen die route kan leveren en spreek pas daarna het mogelijke startmoment af.",
      },
    ],
  },
  plan: {
    eyebrow: "Doelen die in het dagelijks leven herkenbaar zijn",
    heading: "Persoonlijk plan, voortgang en netwerk",
    intro:
      "Gentle Teaching en de presentiebenadering vormen de basis: eerst een betrouwbare relatie, aandachtig luisteren en aansluiten bij het dagelijks leven. De jongere heeft een mentor of persoonlijk begeleider als vast aanspreekpunt.",
    text: "Persoonlijke doelen, passende ondersteuning en afspraken met betrokkenen geven richting aan de begeleiding. Bij evaluaties bespreken de jongere en begeleider wat lukt, wat moeilijk blijft en wat moet worden bijgesteld. De ervaring van de jongere hoort daarbij.",
    examplesTitle: "Zo kan een doel concreet worden",
    examplesNote:
      "Illustratieve voorbeelden, geen vast programma, planformat of gegarandeerd resultaat. Doelen en stappen verschillen per jongere.",
    exampleLabels: {
      goal: "Doel",
      step: "Kleine stap",
      people: "Betrokkenen",
      progress: "Voortgang",
    },
    examples: [
      {
        title: "Meer overzicht in de dag",
        goal: "Afspraken voor school of werk beter kunnen overzien.",
        step: "Samen een overzicht maken en oefenen met het voorbereiden van een afspraak.",
        people:
          "De jongere en begeleider; school of werk kan waar passend meedenken.",
        progress:
          "Wat lukt zelfstandig, wanneer helpt een herinnering en wat moet eenvoudiger?",
      },
      {
        title: "Zelf een maaltijd voorbereiden",
        goal: "Meer zelfstandigheid bij boodschappen en koken.",
        step: "Een maaltijd kiezen, een boodschappenlijst maken en samen de bereiding oefenen.",
        people:
          "De jongere en begeleider; een naaste kan op een afgesproken manier aansluiten.",
        progress:
          "Welke stappen gaan al zonder hulp en waarbij is nog steun nodig?",
      },
      {
        title: "Overzicht over geld en post",
        goal: "Beter begrijpen welke vaste uitgaven en afspraken er zijn.",
        step: "Post ordenen en met begeleiding een eenvoudig overzicht van inkomsten en uitgaven maken.",
        people:
          "De jongere, begeleider en zo nodig een al betrokken ondersteuner.",
        progress:
          "Kan de jongere uitleggen wat betaald moet worden en op tijd hulp vragen?",
      },
    ],
    coordination: [
      {
        title: "Evaluaties en terugkoppeling",
        text: "Spreek samen af wie de doelen en afspraken vastlegt, wanneer evaluaties plaatsvinden en hoe de voortgang wordt teruggekoppeld. Spreek ook af wie bijstellingen bewaakt. Er wordt geen vaste rapportagefrequentie, trajectduur of digitaal portaal beloofd.",
      },
      {
        title: "Samen met ouders en netwerk",
        text: "We betrekken ouders, naasten, gemeente, school en andere professionals waar dat passend is. Stem rollen, overleg en informatieafspraken af op leeftijd, bevoegdheid, toestemming en geldende regels. Betrokkenheid betekent niet automatisch toegang tot alle gegevens.",
      },
      {
        title: "Team en beroepsregistraties",
        text: "Binnen Zorgkompas Groep werken SKJ-geregistreerde medewerkers en is een GZ-psycholoog met BIG-registratie betrokken. Registraties zijn persoonsgebonden en gelden voor de betreffende professional, niet voor de organisatie als geheel. Bespreek tijdens het eerste overleg welke deskundigheid bij de begeleidingsvraag aansluit.",
      },
    ],
    workingLabel: "Meer over onze werkwijze",
    teamLabel: "Ons team en deskundigheid",
    aboutLabel: "Over Zorgkompas Groep",
    qualityLabel: "Kwaliteit en ondersteuning",
  },
  funding: {
    eyebrow: "Afstemming over de route voor de individuele jongere",
    heading: "Financiering, werkgebied en contractering",
    intro:
      "Stem de financiering vooraf af met de betrokken gemeente of verwijzer. De doelgroep 12 tot 23 jaar zegt niet welke wettelijke route, vergoeding of leveringsafspraak voor iedere jongere geldt.",
    items: [
      {
        title: "Gemeente en toegang",
        text: "Bespreek samen wie bevoegd is en welke verwijzing, toestemming, beschikking of andere besluitvorming nodig is. Stem ook af wie de zorg betaalt, welke omvang en duur zijn afgesproken en of er eventuele kosten voor de jongere gelden.",
      },
      {
        title: "Levering en werkgebied",
        text: "De woonlocaties liggen in Babberich en Arnhem. Bespreek afzonderlijk of ambulante begeleiding in de betreffende woonplaats mogelijk is. Stem per route en gemeente met ons af welke leveringsafspraken gelden; hier staat geen lijst met actuele contractregio’s of tarieven.",
      },
      {
        title: "Ruim vóór 18 jaar",
        text: "Bespreek welke ondersteuning nodig blijft, wie het vervolg coördineert en welke nieuwe toestemming, beschikking of leveringsafspraak nodig kan zijn. Jeugdhulp loopt niet automatisch door tot 23 jaar; leeftijd alleen geeft geen recht op een vervolgroute.",
      },
      {
        title: "Gemeentelijke contracten en samenwerking",
        text: "Zorgkompas Groep heeft op dit moment nog geen gemeentelijke contracten afgesloten. We staan open voor gesprekken over toekomstige samenwerkingsmogelijkheden en afspraken met gemeenten en andere verwijzers.",
      },
      {
        title: "Persoonsgebonden budget (PGB)",
        text: "Aanmelden op basis van een PGB is mogelijk. Iedere aanvraag wordt afzonderlijk beoordeeld op de ondersteuningsvraag, de passendheid van het zorgaanbod en de geldende PGB-voorwaarden. Een PGB-aanvraag leidt niet automatisch tot acceptatie of een start.",
      },
      {
        title: "Tarieven en productinformatie",
        text: "Tarieven en aanvullende productinformatie verstrekken wij uitsluitend op aanvraag. Er staan daarom geen bedragen of prijslijsten op deze website. Neem contact op voor informatie over de relevante begeleiding, financieringsroute en benodigde productinformatie.",
      },
    ],
    routeNote:
      "De financieringsroute moet vóór een mogelijke start worden besproken en beoordeeld. Een eerste contact, verwijzing of PGB-aanvraag is geen toezegging over vergoeding, levering, plaatsing of een startdatum.",
    transitionLabel: "18 jaar en dan?",
  },
  documents: {
    eyebrow: "Praktische gegevens voor uw voorbereiding",
    heading: "Registratiegegevens en beschikbare documenten",
    kvkLabel: "KvK-nummer",
    agbLabel: "AGB-code",
    addressLabel: "Openbaar bezoekadres · op afspraak",
    registrationNote:
      "KvK-nummer en AGB-code identificeren de organisatie. Ze zijn geen bewijs van contractering, certificering of toestemming om binnen iedere zorgroute te leveren. Het bezoekadres is niet automatisch een woonadres.",
    downloadsTitle: "Aanmeldfactsheet en bewerkbare bron",
    downloadsText:
      "De beschikbare factsheet vat begeleiding, woonlocaties en de eerste aanmeldstappen samen. U kunt de PDF openen of downloaden en de bestaande ODT-bron gebruiken.",
    qualityNote:
      "Dit is een aanmeldfactsheet, geen kwaliteitscertificaat of formele beleidsregeling. Vraag afzonderlijk naar actuele kwaliteits- en leveringsafspraken; daarvoor worden hier geen onbevestigde documenten aangeboden.",
    statusTitle: "Welke informatie en documenten zijn er?",
    statusItems: [
      {
        title: "Openbaar op deze website",
        text: "De aanmeldfactsheet (PDF en bewerkbare ODT-bron) is openbaar beschikbaar. Ook de pagina’s over kwaliteit, meldcode, klachten en privacy geven openbare informatie en routes.",
      },
      {
        title: "Informatie en route-uitleg",
        text: "De factsheet en de pagina Ons team & deskundigheid helpt bij de voorbereiding, maar zijn geen formeel kwaliteitscertificaat of eigen beleidsregeling. De meldcodepagina beschrijft landelijke normuitleg; de klachten- en privacypagina’s beschrijven routes en aandachtspunten.",
      },
      {
        title: "Niet openbaar gepubliceerd",
        text: "Eigen gedateerde kwaliteits-, veiligheids-, meldcode-, incident-, medicatie- en cliëntveiligheidsdocumenten, protocollen, werkinstructies en verantwoordingsinformatie worden niet als openbare downloads aangeboden. Vraag ons welke actuele afspraken of documenten op de betreffende begeleiding van toepassing zijn en of inzage mogelijk is.",
      },
    ],
    downloadLabel: "Download de aanmeldfactsheet (PDF)",
    qualityLabel: "Lees over kwaliteit en actuele afspraken",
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

export type KnowledgeArticleSection = {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

export type KnowledgeArticleDetail = {
  id: string;
  title: string;
  description: string;
  href: string;
  seoTitle: string;
  h1: string;
  intro: string;
  category: string;
  image: string;
  imageAlt: string;
  keywords: string[];
  sections: KnowledgeArticleSection[];
  faq: { question: string; answer: string }[];
  sources: { label: string; href: string }[];
  relatedIds: string[];
};

export const knowledgeArticleDetails: KnowledgeArticleDetail[] = [
  {
    id: "wat-is-jeugdzorg",
    title: "Wat is jeugdzorg?",
    description:
      "Wat is jeugdzorg en hoe verschilt het van jeugdhulp en ondersteuning? Lees over doelgroepen, routes en hulp vanaf 18 jaar.",
    href: "/kennisplein/wat-is-jeugdzorg",
    seoTitle: "Wat is jeugdzorg? Uitleg over jeugdhulp | Zorgkompas",
    h1: "Wat is jeugdzorg?",
    intro:
      "Jeugdzorg is een brede naam voor hulp, zorg en bescherming voor kinderen, jongeren en gezinnen. Op deze pagina lees je wat jeugdzorg en jeugdhulp betekenen, wie kan helpen en hoe je een vraag kunt bespreken.",
    category: "Jeugdzorg en jeugdhulp",
    image: "/images/knowledge/wat-is-jeugdzorg.png",
    imageAlt: "Illustratie bij de uitleg over jeugdzorg",
    keywords: [
      "wat is jeugdzorg",
      "jeugdhulp aanvragen",
      "verschil jeugdzorg en jeugdhulp",
      "ondersteuning voor jongeren",
      "jeugdhulp vanaf 18 jaar",
    ],
    sections: [
      {
        id: "begrippen",
        title: "Jeugdzorg, jeugdhulp en ondersteuning",
        paragraphs: [
          "Jeugdzorg is de overkoepelende term. In die brede betekenis vallen jeugdhulp, jeugdbescherming en jeugdreclassering eronder. Jeugdhulp is het wettelijke begrip voor hulp en ondersteuning aan jeugdigen en hun ouders.",
          "Ondersteuning is een breder woord. Het kan gaan om hulp van ouders, familie, school, een wijkteam of een professionele aanbieder. De woorden worden in gesprekken soms door elkaar gebruikt. Vraag daarom altijd welke vorm van hulp precies wordt bedoeld.",
        ],
      },
      {
        id: "voor-wie",
        title: "Voor wie kan jeugdhulp passen?",
        paragraphs: [
          "Jeugdhulp kan worden besproken wanneer een jongere vastloopt in de ontwikkeling, thuis, op school, op het werk of in het dagelijks leven. Voorbeelden zijn opvoedvragen, psychische klachten, gedragsproblemen, een beperking, een chronische ziekte of een onveilige situatie.",
          "Een duidelijke diagnose is niet altijd nodig om een hulpvraag te bespreken. De situatie, de behoeften van de jongere en de steun die al beschikbaar is bepalen samen welke route passend kan zijn. Dat betekent ook dat niet iedere jongere automatisch recht heeft op dezelfde vorm van jeugdzorg.",
        ],
      },
      {
        id: "wie-regelt",
        title: "Wie regelt jeugdhulp?",
        paragraphs: [
          "Gemeenten organiseren de toegang tot veel vormen van jeugdhulp en maken afspraken met aanbieders. Vaak begint een gesprek bij het jeugdteam, sociaal wijkteam, Centrum voor Jeugd en Gezin of een vergelijkbaar lokaal team.",
          "Een huisarts, jeugdarts of medisch specialist kan voor bepaalde hulp verwijzen. Een verwijzing betekent niet automatisch dat een specifieke plek of aanbieder beschikbaar is. De route hangt af van de hulpvraag, leeftijd, gemeente en wettelijke regeling.",
        ],
      },
      {
        id: "vormen",
        title: "Welke vormen van hulp zijn er?",
        paragraphs: [
          "Jeugdhulp kan bestaan uit opvoedondersteuning, gesprekken, ambulante begeleiding, behandeling, daghulp, logeren, pleegzorg of verblijf. Bij ambulante hulp blijft een jongere thuis of op de eigen woonplek. Bij verblijf woont een jongere tijdelijk of langer op een andere plek.",
          "De hulp wordt afgestemd op de hulpvraag en de doelen. Bij meerdere betrokkenen helpt het om vast te leggen wie contact houdt, welke stap wordt gezet en wanneer wordt geëvalueerd.",
        ],
      },
      {
        id: "stappen",
        title: "Zo kun je een hulpvraag bespreken",
        paragraphs: [
          "Je hoeft niet vooraf de juiste naam voor de hulp te kennen. Beschrijf wat er in het dagelijks leven gebeurt, wat al geprobeerd is en wat de jongere graag anders zou willen.",
        ],
        bullets: [
          "Benoem wat er speelt en welke verandering gewenst is.",
          "Kies een eerste aanspreekpunt, zoals de gemeente, het jeugdteam, het CJG of de huisarts.",
          "Bespreek welke doelen en ondersteuning passend kunnen zijn.",
          "Vraag welke aanvraag, verwijzing of wettelijke route geldt.",
          "Leg contactpersonen en vervolgmomenten vast.",
        ],
      },
      {
        id: "zorgkompas",
        title: "Wat biedt Zorgkompas?",
        paragraphs: [
          "Zorgkompas richt zich op jongeren van 12 tot 23 jaar. We bieden wonen met begeleiding in Babberich en Arnhem en ambulante begeleiding thuis of in de wijk. Samen werken we aan persoonlijke doelen en vaardigheden die passen bij het dagelijks leven.",
          "Of een traject past, hangt af van de hulpvraag, de beoordeling van de betrokken gemeente of verwijzer, financiering en actuele beschikbaarheid. Zorgkompas garandeert geen plek, zorg of financiering.",
        ],
      },
    ],
    faq: [
      {
        question: "Is jeugdzorg alleen voor jongeren met een diagnose?",
        answer:
          "Nee. Een hulpvraag kan ook gaan over opvoeden, ontwikkeling, gedrag of vastlopen in het dagelijks leven zonder vastgestelde diagnose. De gemeente of verwijzer bespreekt welke ondersteuning passend is.",
      },
      {
        question: "Kan ik zelf jeugdhulp aanvragen?",
        answer:
          "Vaak kun je zelf contact opnemen met de gemeente, het jeugdteam, het CJG of een sociaal wijkteam. Voor sommige hulp kan een huisarts, jeugdarts of medisch specialist verwijzen. De route verschilt per situatie.",
      },
      {
        question: "Wat gebeurt er als iemand 18 wordt?",
        answer:
          "Jeugdhulp stopt meestal bij 18 jaar, maar kan soms onder voorwaarden doorlopen tot maximaal 23 jaar. Ook kunnen de Wmo, Zorgverzekeringswet of Wlz relevant worden. Bespreek de overgang op tijd.",
      },
    ],
    sources: [
      { label: "Rijksoverheid – Jeugdhulp bij gemeenten", href: "https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/jeugdhulp/jeugdhulp-bij-gemeenten" },
      { label: "Nederlands Jeugdinstituut – Verschil tussen jeugdzorg en jeugdhulp", href: "https://www.nji.nl/system/files/2021-07/Wat-is-het-verschil-tussen-jeugdzorg-en-jeugdhulp-handout.pdf" },
      { label: "Regelhulp – Jeugdhulp aanvragen", href: "https://www.regelhulp.nl/onderwerpen/wetten-regels/jeugdwet/jeugdhulp-regelen" },
      { label: "Regelhulp – Wie krijgt jeugdhulp vanuit de Jeugdwet", href: "https://www.regelhulp.nl/onderwerpen/wetten-regels/jeugdwet/wie" },
      { label: "Regelhulp – Overgang van Jeugdwet naar Wmo, Zvw of Wlz", href: "https://www.regelhulp.nl/onderwerpen/zorg-organiseren/van-jeugd-naar-18/vanuit-de-jeugdwet" },
    ],
    relatedIds: ["jeugdhulp-of-jeugdzorg", "aanmelding-jeugdzorg", "begeleiding-18-tot-23-jaar"],
  },
  {
    id: "wanneer-begeleiding-jongere",
    title: "Wanneer heeft een jongere begeleiding nodig?",
    description:
      "Herken signalen dat extra begeleiding kan helpen, begin een goed gesprek en weet wanneer directe veiligheid voorrang heeft.",
    href: "/kennisplein/wanneer-begeleiding-jongere",
    seoTitle: "Wanneer heeft een jongere begeleiding nodig? | Zorgkompas",
    h1: "Wanneer heeft een jongere begeleiding nodig?",
    intro:
      "Een jongere heeft mogelijk baat bij extra begeleiding als dagelijkse dingen langere tijd niet goed lukken of zorgen zich opstapelen. Een signaal is geen diagnose, maar kan wel een reden zijn om rustig te onderzoeken wat er speelt.",
    category: "Begeleiding en ontwikkeling",
    image: "/images/knowledge/begeleiding-nodig.png",
    imageAlt: "Illustratie bij signalen dat een jongere begeleiding nodig kan hebben",
    keywords: [
      "begeleiding voor jongeren",
      "signalen extra begeleiding jongere",
      "jongere loopt vast",
      "begeleiding thuis voor jongeren",
      "gesprek over hulp met jongere",
    ],
    sections: [
      {
        id: "signalen",
        title: "Welke signalen kunnen op extra steun wijzen?",
        paragraphs: [
          "Let vooral op verandering en op de invloed daarvan op het dagelijks leven. Eén lastige periode zegt niet meteen dat begeleiding nodig is. Meerdere signalen die aanhouden of elkaar versterken, zijn wel een goede aanleiding voor een gesprek.",
        ],
        bullets: [
          "Afspraken, school, werk of opleiding steeds vaker niet halen.",
          "Zich terugtrekken uit vrienden, gezin of activiteiten die eerder wel lukten.",
          "Moeite hebben met opstaan, slapen, eten, persoonlijke verzorging of dagritme.",
          "Snel overprikkeld, boos, verdrietig of gespannen zijn, of juist stil worden.",
          "Geldzaken, administratie, reizen, wonen of andere praktische zaken niet overzien.",
          "Zelf zeggen: ‘Ik weet niet meer hoe ik dit moet aanpakken.’",
        ],
      },
      {
        id: "doelen",
        title: "Begeleiding sluit aan op persoonlijke doelen",
        paragraphs: [
          "Begeleiding hoeft niet te beginnen met een groot plan. Een jongere kan eerst willen werken aan een vast ritme, school of werk oppakken, zelfstandig reizen, beter contact thuis of een eigen woonplek.",
          "Ambulante begeleiding betekent dat iemand thuis blijft wonen en op afgesproken momenten ondersteuning krijgt. Dat kan thuis, op school, in de wijk of bij een aanbieder. De vorm en frequentie hangen af van de situatie en de route met gemeente of verwijzer.",
        ],
      },
      {
        id: "gesprek",
        title: "Hoe begin je een gesprek over hulp?",
        paragraphs: [
          "Kies een rustig moment. Begin met wat je ziet en niet met een oordeel. Geef ruimte voor stilte en luister eerst. Vraag wat de jongere zelf merkt, wat al een beetje helpt en wie vertrouwd voelt.",
          "Het helpt om één klein doel te kiezen en af te spreken wanneer je opnieuw kijkt. Betrek een ouder, naaste, mentor, huisarts, jeugdteam of sociaal wijkteam als dat passend is en de jongere weet wie wordt betrokken.",
        ],
      },
      {
        id: "stappen",
        title: "Praktisch stappenplan",
        paragraphs: [
          "Een eerste gesprek hoeft niet meteen alle antwoorden te geven. Gebruik de volgende stappen om overzicht te krijgen.",
        ],
        bullets: [
          "Noteer enkele concrete veranderingen en hoe lang ze spelen.",
          "Vraag naar de beleving van de jongere en wat al helpt.",
          "Kies één haalbaar doel voor de komende periode.",
          "Betrek een passende volwassene of professional.",
          "Spreek af wie je belt als de situatie snel verslechtert.",
        ],
      },
      {
        id: "veiligheid",
        title: "Wanneer heeft acute veiligheid voorrang?",
        paragraphs: [
          "Wacht niet op een intake of vervolggesprek als een jongere direct gevaar loopt. Bel 112 bij direct gevaar. Bij zorgen over mishandeling of een onveilige thuissituatie kun je voor advies terecht bij Veilig Thuis. Bij direct gevaar blijft 112 de aangewezen route.",
        ],
      },
      {
        id: "zorgkompas",
        title: "Begeleiding bij Zorgkompas",
        paragraphs: [
          "Zorgkompas begeleidt jongeren van 12 tot 23 jaar met wonen met begeleiding in Babberich of Arnhem, of met ambulante begeleiding thuis en in de wijk. We bespreken persoonlijke doelen en een passende vervolgstap. Of deze vorm past, hangt af van de situatie en de route met gemeente of verwijzer.",
        ],
      },
    ],
    faq: [
      {
        question: "Is een diagnose nodig om begeleiding te vragen?",
        answer:
          "Nee. Je kunt hulp vragen omdat het dagelijks leven vastloopt, ook als nog niet duidelijk is waarom. Beschrijf wat je ziet, wat de jongere ervaart en welk doel steun kan hebben.",
      },
      {
        question: "Kan een jongere zelf om hulp vragen?",
        answer:
          "Ja. Een jongere kan een vertrouwde volwassene, het CJG, jeugdteam of sociaal wijkteam benaderen. De manier waarop hulp wordt geregeld, verschilt per leeftijd en situatie.",
      },
      {
        question: "Wanneer is ambulante begeleiding passend?",
        answer:
          "Ambulante begeleiding kan passen wanneer de jongere thuis woont en op afgesproken momenten ondersteuning wil bij persoonlijke doelen, zoals dagstructuur, school, werk of praktische zaken.",
      },
    ],
    sources: [
      { label: "Rijksoverheid – Waar vind ik hulp voor mijn kind?", href: "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/jeugdhulp/hulp-vinden-voor-kind-4-18-jaar" },
      { label: "Regelhulp – Soorten jeugdhulp vanuit de Jeugdwet", href: "https://www.regelhulp.nl/onderwerpen/wetten-regels/jeugdwet/wat-is" },
      { label: "Nederlands Jeugdinstituut – Hoe praat ik met ouders over kindermishandeling?", href: "https://www.nji.nl/kennis/kindermishandeling/hoe-praat-ik-met-ouders-over-kindermishandeling" },
      { label: "Rijksoverheid – Wat kan ik doen bij vermoedens van kindermishandeling?", href: "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/kindermishandeling/doen-bij-vermoedens-van-kindermishandeling" },
      { label: "Regelhulp – Rol van de gemeente bij de Jeugdwet", href: "https://www.regelhulp.nl/onderwerpen/wetten-regels/jeugdwet/veelgestelde-vragen-over-de-jeugdwet" },
    ],
    relatedIds: ["aanmelding-jeugdzorg", "begeleid-wonen-jongeren", "wat-is-jeugdzorg"],
  },
  {
    id: "begeleid-wonen-jongeren",
    title: "Wat is begeleid wonen voor jongeren?",
    description:
      "Wat is begeleid wonen voor jongeren? Lees over dagelijkse begeleiding, 24-uursbegeleiding, slaapdiensten en persoonlijke doelen.",
    href: "/kennisplein/begeleid-wonen-jongeren",
    seoTitle: "Begeleid wonen voor jongeren: uitleg | Zorgkompas",
    h1: "Wat is begeleid wonen voor jongeren?",
    intro:
      "Begeleid wonen betekent dat een jongere een eigen plek of woonplek deelt met anderen en ondersteuning krijgt bij het dagelijks leven. De begeleiding kan licht en op afspraak zijn of intensiever, afhankelijk van de situatie en doelen.",
    category: "Wonen en begeleiding",
    image: "/images/knowledge/begeleid-wonen.png",
    imageAlt: "Illustratie bij begeleid wonen voor jongeren",
    keywords: [
      "begeleid wonen jongeren",
      "wonen met begeleiding",
      "24-uursbegeleiding jongeren",
      "slaapdienst begeleid wonen",
      "ambulante begeleiding jongeren",
    ],
    sections: [
      {
        id: "vormen",
        title: "Welke vormen van begeleiding zijn er?",
        paragraphs: [
          "Bij begeleid wonen woont een jongere zo zelfstandig mogelijk. Een begeleider kan op afgesproken momenten langskomen. Samen kan de jongere oefenen met plannen, koken, opruimen, afspraken onthouden, omgaan met geld en contact met school, werk en anderen.",
          "Soms past een woonplek met meer nabijheid beter. Beschermd wonen is doorgaans intensiever en biedt begeleiding in of vanuit een woonvoorziening. De hoeveelheid begeleiding kan per situatie sterk verschillen.",
        ],
      },
      {
        id: "24-uursbegeleiding",
        title: "Wat betekent 24-uursbegeleiding?",
        paragraphs: [
          "24-uursbegeleiding betekent dat er gedurende de dag en nacht een vorm van ondersteuning, toezicht, bereikbaarheid of achterwacht is geregeld. De precieze invulling verschilt per aanbieder en woonvorm.",
          "Het betekent niet automatisch één-op-één begeleiding zonder onderbreking. Het betekent ook niet dat een medewerker alle dagelijkse taken overneemt. De ondersteuning volgt de afspraken in het begeleidingsplan.",
        ],
      },
      {
        id: "slaapdienst",
        title: "Wat is een slaapdienst?",
        paragraphs: [
          "Een slaapdienst is een nachtdienst waarbij een medewerker op of bij de woonlocatie aanwezig is en kan slapen. De medewerker kan volgens de afspraken worden gewekt. Dat is iets anders dan een wakende nachtdienst, waarbij iemand wakker en actief beschikbaar blijft.",
          "Vraag vóór de start waarvoor de medewerker kan worden gewekt, hoe contact wordt gemaakt en wanneer andere hulp wordt ingeschakeld. Een andere woonplek kan werken met telefonische bereikbaarheid of een achterwacht.",
        ],
      },
      {
        id: "doelen",
        title: "Hoe worden doelen en het dagelijks leven afgestemd?",
        paragraphs: [
          "Goede begeleiding begint bij het perspectief van de jongere. Een toekomstplan kan helpen om wensen en doelen te ordenen. Denk aan steun, wonen, school en werk, inkomen en welzijn.",
          "Een doel wordt werkbaar wanneer het wordt vertaald naar kleine stappen. Een jongere kan bijvoorbeeld zelf de was plannen. De begeleider helpt eerst met overzicht en kijkt later mee. Afspraken worden aangepast wanneer de situatie verandert.",
        ],
      },
      {
        id: "voorbereiden",
        title: "Zo bereid je een gesprek over wonen voor",
        paragraphs: [
          "Beschrijf een gewone dag en noteer wanneer opstaan, school, werk, eten en slapen lukken of lastig zijn. Kies daarna een paar persoonlijke doelen en vraag specifiek hoe de begeleiding overdag en ’s nachts is geregeld.",
        ],
        bullets: [
          "Vraag naar het verschil tussen aanwezigheid, slaapdienst, wakende dienst en achterwacht.",
          "Bespreek wie bereikbaar is en wat er gebeurt als een afspraak niet lukt.",
          "Vraag hoe ouders, naasten en verwijzers betrokken kunnen worden.",
          "Plan een evaluatiemoment om te kijken wat werkt.",
        ],
      },
      {
        id: "zorgkompas",
        title: "Begeleid wonen bij Zorgkompas",
        paragraphs: [
          "Zorgkompas werkt voor jongeren van 12 tot 23 jaar. We bieden wonen met begeleiding in Babberich en Arnhem en ambulante begeleiding thuis of in de wijk. De begeleiding sluit aan op persoonlijke doelen.",
          "Neem contact op om de situatie, doelen en gewenste ondersteuning te bespreken. Een plek, zorg, financiering of beschikbaarheid kan niet vooraf worden gegarandeerd.",
        ],
      },
    ],
    faq: [
      {
        question: "Is begeleid wonen hetzelfde als beschermd wonen?",
        answer:
          "Nee. Bij begeleid wonen woont iemand vaak zelfstandig en komt een begeleider op afspraak langs. Beschermd wonen is een intensievere woonvorm met begeleiding in of vanuit een woonvoorziening.",
      },
      {
        question: "Kan ik zelf kiezen hoeveel begeleiding ik krijg?",
        answer:
          "De ondersteuning wordt afgestemd op de persoonlijke situatie, behoeften en doelen. De uiteindelijke indicatie, financiering en beschikbaarheid hangen af van de bevoegde gemeente, verwijzer en aanbieder.",
      },
      {
        question: "Kan een jongere bij Zorgkompas wonen?",
        answer:
          "Neem contact op om de situatie en doelen te bespreken. Zorgkompas werkt voor jongeren van 12 tot 23 jaar in Babberich en Arnhem en biedt ook ambulante begeleiding thuis of in de wijk.",
      },
    ],
    sources: [
      { label: "Rijksoverheid – Beschermd wonen", href: "https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/beschermd-wonen-en-maatschappelijke-opvang/beleid-beschermd-wonen" },
      { label: "Regelhulp – Beschermd wonen", href: "https://www.regelhulp.nl/onderwerpen/mijn-situatie/psychische-klachten/beschermd-wonen" },
      { label: "Nederlands Jeugdinstituut – Toekomstgericht werken", href: "https://www.nji.nl/kennis/jeugd-naar-volwassenheid/aanpak-toekomstgericht-werken-begeleiding-naar-volwassenheid" },
      { label: "Nederlands Jeugdinstituut – Een toekomstplan maken", href: "https://www.nji.nl/kennis/jeugd-naar-volwassenheid/zo-maak-je-toekomstplan-met-jongere" },
      { label: "Rijksoverheid – Ondersteuning vanuit de Wmo", href: "https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/beschermd-wonen-en-maatschappelijke-opvang/beleid-beschermd-wonen/vraag-en-antwoord/zorg-en-ondersteuning-thuis/ondersteuning-gemeente-wmo-2015-aanvragen" },
    ],
    relatedIds: ["wanneer-begeleiding-jongere", "aanmelding-jeugdzorg", "begeleiding-18-tot-23-jaar"],
  },
  {
    id: "aanmelding-jeugdzorg",
    title: "Hoe werkt een aanmelding voor jeugdzorg?",
    description:
      "Lees hoe een aanmelding voor jeugdzorg verloopt: van hulpvraag en verwijzer tot kennismaking en passende ondersteuning.",
    href: "/kennisplein/aanmelding-jeugdzorg",
    seoTitle: "Aanmelding jeugdzorg: zo werkt het | Zorgkompas",
    h1: "Hoe werkt een aanmelding voor jeugdzorg?",
    intro:
      "Een aanmelding voor jeugdzorg begint meestal met een vraag over opgroeien, ontwikkeling, gedrag, wonen of de situatie thuis. Je hoeft vooraf niet precies te weten welke hulp nodig is.",
    category: "Aanmelden en hulp vragen",
    image: "/images/knowledge/aanmelding-jeugdzorg.png",
    imageAlt: "Illustratie bij het aanmelden voor jeugdzorg",
    keywords: [
      "aanmelding jeugdzorg",
      "jeugdhulp aanvragen",
      "hulpvraag jongere",
      "gesprek met jeugdteam",
      "wonen met begeleiding",
    ],
    sections: [
      {
        id: "hulpvraag",
        title: "1. Begin bij de hulpvraag",
        paragraphs: [
          "Bedenk wat er op dit moment lastig is. Dat kan gaan over zelfstandig worden, school of werk, contact met anderen, emoties, wonen of de thuissituatie. Beschrijf wat je merkt in het dagelijks leven en wat je graag anders zou willen.",
          "Een hulpvraag hoeft niet in medische termen te worden opgeschreven. Benoem ook wat al goed gaat en wie steun geeft. De gemeente of het lokale jeugdteam kijkt samen met de jongere en ouders welke hulp nodig kan zijn.",
        ],
      },
      {
        id: "ingang",
        title: "2. Wie kan de aanmelding starten?",
        paragraphs: [
          "Jeugdhulp vraag je vaak aan bij de gemeente. Gemeenten werken bijvoorbeeld met een jeugdteam, sociaal wijkteam of Centrum voor Jeugd en Gezin. Vraag je gemeente waar je de hulpvraag kunt melden.",
          "Een huisarts, jeugdarts of medisch specialist kan voor bepaalde vormen van jeugdhulp verwijzen. Ook school, een begeleider of een andere professional kan helpen om de vraag op de goede plek te krijgen.",
        ],
      },
      {
        id: "gesprek",
        title: "3. Het eerste gesprek",
        paragraphs: [
          "Na de aanmelding volgt een gesprek met de gemeente, het jeugdteam of een verwijzer. De gesprekspartner vraagt wat er aan de hand is, hoe lang dit speelt en welke gevolgen het heeft. Wensen, sterke kanten, veiligheid, school of werk, wonen en steun uit de omgeving kunnen aan bod komen.",
          "De jongere hoort een eigen stem te hebben. Ouders, verzorgers en naasten kunnen informatie geven en meedenken. Vraag om uitleg in gewone taal en om afspraken na afloop op papier.",
          "Een onafhankelijke cliëntondersteuner kan helpen bij het voorbereiden van het gesprek, het aanvragen van hulp en het evalueren van de ondersteuning.",
        ],
      },
      {
        id: "passend",
        title: "4. Van hulpvraag naar passende ondersteuning",
        paragraphs: [
          "De gemeente of verwijzer brengt de hulpvraag en omstandigheden in kaart. Daarna wordt besproken welke ondersteuning aansluit, zoals begeleiding thuis of in de wijk, hulp bij opvoeden en ontwikkeling of een andere vorm van jeugdhulp.",
          "Wanneer de gemeente de toegang beoordeelt, wordt een besluit schriftelijk vastgelegd in een beschikking. Bij een verwijzing werkt de aanbieder binnen de afspraken die voor die route gelden.",
          "Zorgkompas richt zich op jongeren van 12 tot 23 jaar. Het aanbod bestaat uit wonen met begeleiding in Babberich en Arnhem en ambulante begeleiding thuis of in de wijk. Een gesprek geeft geen garantie op een plek, zorg, financiering of beschikbaarheid.",
        ],
      },
      {
        id: "stappen",
        title: "Praktisch stappenplan",
        paragraphs: [
          "Een goede voorbereiding maakt het eerste gesprek overzichtelijker. Neem iemand mee die je vertrouwt als dat prettig is.",
        ],
        bullets: [
          "Schrijf op wat moeilijk gaat, wat je wilt bereiken en welke steun al helpt.",
          "Kies een ingang: gemeente, jeugdteam, CJG, huisarts of jeugdarts.",
          "Bereid vragen voor en neem eventueel een ouder, naaste of cliëntondersteuner mee.",
          "Bespreek doelen, vorm van begeleiding en vervolgstappen.",
          "Leg vast wie contact houdt en wanneer jullie opnieuw kijken hoe het gaat.",
        ],
      },
      {
        id: "zorgkompas",
        title: "Aanmelden bij Zorgkompas",
        paragraphs: [
          "Wil je bespreken of de begeleiding van Zorgkompas aansluit? Neem contact op voor een eerste verkenning. Houd je gemeente of verwijzer betrokken bij de route naar passende ondersteuning. Deel via gewone e-mail of WhatsApp geen BSN, dossier of medische informatie.",
        ],
      },
    ],
    faq: [
      {
        question: "Kan ik mezelf aanmelden voor jeugdzorg?",
        answer:
          "Vaak kun je zelf contact opnemen met de gemeente of het lokale jeugdteam. Ook een ouder of verzorger kan de hulpvraag bespreken. Soms is een verwijzing de ingang.",
      },
      {
        question: "Moet ik al weten welke begeleiding ik nodig heb?",
        answer:
          "Nee. Het eerste gesprek is juist bedoeld om de hulpvraag en situatie te verkennen. Vertel wat je merkt, wat je wilt bereiken en wat al geprobeerd is.",
      },
      {
        question: "Kan Zorgkompas vooraf zeggen of er een plek beschikbaar is?",
        answer:
          "Nee. In een gesprek kan Zorgkompas uitleggen welke begeleiding binnen het aanbod past. Een aanmelding of kennismaking geeft geen garantie op een plek, zorg, financiering of beschikbaarheid.",
      },
    ],
    sources: [
      { label: "Rijksoverheid – Waar vind ik hulp voor mijn kind?", href: "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/jeugdhulp/hulp-vinden-voor-kind-4-18-jaar" },
      { label: "Regelhulp – Jeugdhulp aanvragen", href: "https://www.regelhulp.nl/onderwerpen/wetten-regels/jeugdwet/jeugdhulp-regelen" },
      { label: "Nederlands Jeugdinstituut – De Jeugdwet en beslissen over hulp", href: "https://www.nji.nl/kennis/beslissen-over-hulp/jeugdwet-beslissen-over-hulp" },
      { label: "Regelhulp – Rol van de gemeente bij de Jeugdwet", href: "https://www.regelhulp.nl/onderwerpen/wetten-regels/jeugdwet/veelgestelde-vragen-over-de-jeugdwet" },
    ],
    relatedIds: ["wat-is-jeugdzorg", "wanneer-begeleiding-jongere", "begeleid-wonen-jongeren"],
  },
  {
    id: "jeugdhulp-of-jeugdzorg",
    title: "Wat is het verschil tussen jeugdhulp en jeugdzorg?",
    description:
      "Jeugdhulp en jeugdzorg worden vaak door elkaar gebruikt. Lees wat de begrippen betekenen en hoe de Jeugdwet dit regelt.",
    href: "/kennisplein/jeugdhulp-of-jeugdzorg",
    seoTitle: "Jeugdhulp of jeugdzorg: wat is het verschil?",
    h1: "Wat is het verschil tussen jeugdhulp en jeugdzorg?",
    intro:
      "Jeugdhulp en jeugdzorg betekenen niet altijd precies hetzelfde. Jeugdhulp is het belangrijkste wettelijke begrip in de Jeugdwet. Jeugdzorg wordt vaak als bredere verzamelnaam gebruikt.",
    category: "Jeugdzorg en jeugdhulp",
    image: "/images/knowledge/jeugdhulp-of-jeugdzorg.png",
    imageAlt: "Illustratie bij het verschil tussen jeugdhulp en jeugdzorg",
    keywords: [
      "verschil jeugdhulp en jeugdzorg",
      "wat is jeugdhulp",
      "wat is jeugdzorg",
      "Jeugdwet jeugdhulp",
      "jeugdhulp met verblijf",
    ],
    sections: [
      {
        id: "jeugdhulp",
        title: "Wat betekent jeugdhulp?",
        paragraphs: [
          "Jeugdhulp is hulp en ondersteuning voor jeugdigen en hun ouders bij onder meer psychische, psychosociale en gedragsproblemen, een verstandelijke beperking of opvoedingsproblemen. De Jeugdwet noemt ook ondersteuning bij zelfstandig functioneren en meedoen in de samenleving.",
          "Jeugdhulp kan licht of intensief zijn. Voorbeelden zijn opvoedondersteuning, individuele begeleiding, dagbesteding, logeren, jeugd-ggz, behandeling en jeugdhulp met verblijf. Hulp kan thuis, op school, in de wijk of op een andere locatie plaatsvinden.",
        ],
      },
      {
        id: "jeugdzorg",
        title: "Wat bedoelen mensen met jeugdzorg?",
        paragraphs: [
          "Jeugdzorg is in het dagelijks taalgebruik een brede term voor hulp en zorg aan jeugdigen en gezinnen. Het Nederlands Jeugdinstituut beschrijft jeugdzorg als verzamelnaam voor jeugdhulp, jeugdbescherming en jeugdreclassering.",
          "Jeugdbescherming kan aan de orde zijn wanneer een kind niet veilig kan opgroeien. Jeugdreclassering is begeleiding voor jongeren die met politie en justitie in aanraking zijn gekomen. Deze vormen zijn iets anders dan vrijwillige jeugdhulp.",
        ],
      },
      {
        id: "overlap",
        title: "Waarom lopen de begrippen door elkaar?",
        paragraphs: [
          "De woorden verwijzen soms naar verschillende niveaus. Jeugdhulp kan een concrete voorziening of begeleiding zijn. Jeugdzorg kan het bredere geheel van voorzieningen en wettelijke taken betekenen. In een gesprek over jouw situatie is daarom vooral belangrijk welke ondersteuning nodig is, wie daarover beslist en welke regeling geldt.",
          "Sinds de invoering van de Jeugdwet liggen verantwoordelijkheden voor veel vormen van jeugdhulp bij gemeenten. De route, benamingen en samenwerkingspartners kunnen per gemeente verschillen.",
        ],
      },
      {
        id: "verantwoordelijkheid",
        title: "Wie is verantwoordelijk voor jeugdhulp?",
        paragraphs: [
          "Gemeenten zijn verantwoordelijk voor het beschikbaar stellen van veel vormen van jeugdhulp. Zij richten de toegang lokaal in en werken samen met aanbieders, verwijzers en andere professionals.",
          "Een aanvraag, verwijzing of gesprek is geen garantie op een specifieke aanbieder, plek, financiering of startdatum. Dat hangt af van de beoordeling, wettelijke grondslag en actuele beschikbaarheid.",
        ],
      },
      {
        id: "vragen",
        title: "Zo verhelder je welke hulp wordt bedoeld",
        paragraphs: [
          "Vraag eerst waar de hulpvraag over gaat: opvoedondersteuning, begeleiding, behandeling, verblijf, veiligheid of ondersteuning na contact met politie en justitie. Vraag daarna naar de wettelijke route en het aanspreekpunt.",
        ],
        bullets: [
          "Vraag naar het doel en de gewenste verandering.",
          "Vraag of de hulp thuis, in de wijk, op school of met verblijf wordt geboden.",
          "Vraag wie beslist en welke vervolgstap volgt.",
          "Vraag wat je kunt doen als de uitleg of ondersteuning niet passend is.",
        ],
      },
      {
        id: "zorgkompas",
        title: "Wat doet Zorgkompas?",
        paragraphs: [
          "Zorgkompas ondersteunt jongeren van 12 tot 23 jaar met wonen met begeleiding in Babberich en Arnhem en met ambulante begeleiding thuis of in de wijk. We werken samen aan persoonlijke doelen. Een kennismaking geeft geen garantie op een plek, zorg, financiering of beschikbaarheid.",
        ],
      },
    ],
    faq: [
      {
        question: "Is jeugdhulp hetzelfde als jeugdzorg?",
        answer:
          "Niet altijd. Jeugdhulp is het wettelijke begrip voor specifieke ondersteuning, hulp en zorg. Jeugdzorg wordt vaak breder gebruikt voor jeugdhulp samen met jeugdbescherming en jeugdreclassering.",
      },
      {
        question: "Valt begeleiding thuis onder jeugdhulp?",
        answer:
          "Dat kan. Individuele begeleiding en andere vormen van ondersteuning kunnen jeugdhulp zijn. Of begeleiding wordt toegekend, hangt af van de hulpvraag, beoordeling en geldende route.",
      },
      {
        question: "Kan jeugdhulp doorgaan na de achttiende verjaardag?",
        answer:
          "Soms. De Jeugdwet geldt in hoofdzaak tot 18 jaar, maar bepaalde hulp kan onder voorwaarden worden verlengd. Bespreek vóór de verjaardag welke ondersteuning nodig blijft.",
      },
    ],
    sources: [
      { label: "Jeugdwet, artikel 1.1 – begripsbepaling jeugdhulp", href: "https://wetten.overheid.nl/BWBR0034925/2026-01-01/0/Hoofdstuk1/Artikel1.1" },
      { label: "Regelhulp – Soorten jeugdhulp vanuit de Jeugdwet", href: "https://www.regelhulp.nl/onderwerpen/wetten-regels/jeugdwet/wat-is" },
      { label: "Nederlands Jeugdinstituut – Verschil tussen jeugdzorg en jeugdhulp", href: "https://www.nji.nl/system/files/2021-07/Wat-is-het-verschil-tussen-jeugdzorg-en-jeugdhulp-handout.pdf" },
      { label: "Rijksoverheid – Jeugdhulp bij gemeenten", href: "https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/jeugdhulp/jeugdhulp-bij-gemeenten" },
    ],
    relatedIds: ["wat-is-jeugdzorg", "aanmelding-jeugdzorg", "begeleiding-18-tot-23-jaar"],
  },
  {
    id: "begeleiding-18-tot-23-jaar",
    title: "Welke begeleiding is mogelijk voor jongeren van 18 tot 23 jaar?",
    description:
      "Welke hulp past na je 18e? Lees over gemeente, zorgverzekering, Wlz en verlengde jeugdhulp.",
    href: "/kennisplein/begeleiding-18-tot-23-jaar",
    seoTitle: "Begeleiding voor jongeren van 18 tot 23 jaar | Zorgkompas",
    h1: "Welke begeleiding is mogelijk voor jongeren van 18 tot 23 jaar?",
    intro:
      "Rond de 18e verjaardag verandert er veel. Ook de wet waaruit begeleiding of zorg wordt betaald kan veranderen. Welke route past, hangt af van de hulpvraag, woon- en leefsituatie en zorg die al loopt.",
    category: "18 jaar en daarna",
    image: "/images/knowledge/begeleiding-18-23.png",
    imageAlt: "Illustratie bij begeleiding voor jongeren van 18 tot 23 jaar",
    keywords: [
      "begeleiding 18 tot 23 jaar",
      "hulp na je 18e",
      "verlengde jeugdhulp tot 23 jaar",
      "Wmo-begeleiding jongvolwassenen",
      "wonen met begeleiding",
    ],
    sections: [
      {
        id: "verandert",
        title: "Wat verandert er rond 18 jaar?",
        paragraphs: [
          "De Jeugdwet is vooral bedoeld voor kinderen en jongeren tot 18 jaar. Jeugdhulp stopt meestal op de 18e verjaardag, maar soms kan hulp doorlopen of op tijd worden overgedragen naar een andere wet.",
          "Vanaf 18 jaar regel je zelf je zorgverzekering en veel geldzaken. Bespreek daarom ruim vóór de verjaardag welke hulp blijft, wie het vervolg regelt en welk loket een besluit neemt.",
        ],
      },
      {
        id: "routes",
        title: "Welke routes zijn er na je 18e?",
        paragraphs: [
          "De Wmo kan ondersteuning bieden om zelfstandig te wonen en mee te doen in de samenleving. De gemeente onderzoekt de persoonlijke situatie en bepaalt welke ondersteuning passend is.",
          "Medische zorg en sommige vormen van behandeling vallen onder de Zorgverzekeringswet. De Wlz is bedoeld voor mensen die levenslang permanent toezicht of 24 uur per dag zorg in de nabijheid nodig hebben. Het CIZ beoordeelt of aan de voorwaarden is voldaan.",
          "Verlengde jeugdhulp kan onder voorwaarden doorlopen tot uiterlijk 23 jaar. De gemeente beslist hierover. Het is dus een mogelijke route, geen standaardverlenging voor iedereen.",
        ],
      },
      {
        id: "financiering",
        title: "Waarom verschilt de route per situatie?",
        paragraphs: [
          "Dezelfde woorden, zoals begeleiding, wonen of dagbesteding, kunnen in verschillende wetten voorkomen. De aard van de hulpvraag bepaalt welke wet voorliggend is. Ondersteuning om zelfstandig te wonen kan bij de gemeente horen, terwijl behandeling onder de zorgverzekering valt.",
          "Ook onderwijs, werk, inkomen, woonplaats en bestaande indicaties hebben invloed op de afspraken. Vraag bij twijfel om uitleg van de gemeente, zorgverzekeraar, het CIZ of een onafhankelijke cliëntondersteuner.",
        ],
      },
      {
        id: "stappen",
        title: "Praktisch stappenplan voor de overgang",
        paragraphs: [
          "Begin liefst enkele maanden vóór de 18e verjaardag. Een toekomstplan helpt om doelen en verantwoordelijkheden overzichtelijk te maken.",
        ],
        bullets: [
          "Schrijf op welke hulp nodig is bij wonen, school, werk, sociale contacten en dagelijkse structuur.",
          "Breng de huidige beschikking, indicatie of behandeling en einddatum in kaart.",
          "Vraag bij de gemeente naar Wmo of verlengde jeugdhulp.",
          "Vraag de zorgverzekeraar of behandelaar welke Zvw-route geldt.",
          "Vraag het CIZ om informatie als een Wlz-route mogelijk relevant is.",
          "Leg vast wie de aanvraag doet en wanneer het vervolggesprek plaatsvindt.",
        ],
      },
      {
        id: "zorgkompas",
        title: "Begeleiding bij Zorgkompas",
        paragraphs: [
          "Zorgkompas richt zich op jongeren van 12 tot 23 jaar. In Babberich en Arnhem is wonen met begeleiding mogelijk. Daarnaast bieden we ambulante begeleiding thuis en in de wijk. We werken samen aan persoonlijke doelen.",
          "Of begeleiding past en of er plek is, hangt af van de persoonlijke situatie, financiering en capaciteit. Neem contact op om de mogelijkheden te bespreken.",
        ],
      },
    ],
    faq: [
      {
        question: "Kan begeleiding automatisch doorlopen tot 23 jaar?",
        answer:
          "Nee. Verlengde jeugdhulp is alleen mogelijk wanneer aan de wettelijke voorwaarden is voldaan en de gemeente hierover beslist. Soms past Wmo, Zvw of Wlz beter.",
      },
      {
        question: "Wie betaalt begeleiding bij wonen na mijn 18e?",
        answer:
          "Dat hangt af van de aard van de begeleiding en je situatie. De gemeente kan Wmo-ondersteuning bieden, terwijl behandeling of andere zorg onder een andere wet kan vallen.",
      },
      {
        question: "Kan ik zelf kiezen waar ik woon of welke hulpverlener ik krijg?",
        answer:
          "Je kunt je wensen en doelen bespreken. Een passende plek of hulpverlener hangt ook af van indicatie, afspraken, beschikbaarheid en wat een aanbieder kan leveren.",
      },
    ],
    sources: [
      { label: "Regelhulp – Overgang van Jeugdwet naar Wmo, Zvw of Wlz", href: "https://www.regelhulp.nl/onderwerpen/zorg-organiseren/van-jeugd-naar-18/vanuit-de-jeugdwet" },
      { label: "Regelhulp – Hulp thuis vanuit verschillende wetten", href: "https://www.regelhulp.nl/onderwerpen/zorg-organiseren/welke-wet" },
      { label: "Nederlands Jeugdinstituut – Welke wetten en regels zijn belangrijk?", href: "https://www.nji.nl/kennis/jeugd-naar-volwassenheid/welke-wetten-regels-zijn-belangrijk" },
      { label: "Rijksoverheid – Checklist bij 18 jaar worden", href: "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/achttien-jaar-worden/checklist-bij-18-jaar-worden" },
      { label: "Regelhulp – Jongeren met Wlz-zorg die 18 jaar worden", href: "https://www.regelhulp.nl/onderwerpen/zorg-organiseren/van-jeugd-naar-18/vanuit-de-wlz" },
    ],
    relatedIds: ["wat-is-jeugdzorg", "begeleid-wonen-jongeren", "jeugdhulp-of-jeugdzorg"],
  },
];

export const knowledgeArticleByPath = new Map(
  knowledgeArticleDetails.map(article => [article.href, article])
);

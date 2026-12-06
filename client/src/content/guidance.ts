export const guidanceOptions = [
  {
    id: "wonen",
    label: "Wonen met begeleiding",
    title: "Een woonplek als basis",
    href: "/24-uursbegeleiding",
    linkLabel: "Lees over 24-uursbegeleiding",
    fields: [
      {
        label: "Voor wie",
        text: "Jongeren van 12 tot 23 jaar met een woon- en begeleidingsvraag. We bespreken samen of de benodigde ondersteuning past.",
      },
      {
        label: "Waar",
        text: "In De Linde in Babberich of De Eik in Arnhem, Gelderland. Elke locatie heeft een eigen woonomgeving en kamerindeling.",
      },
      {
        label: "Begeleiding",
        text: "Ondersteuning bij het dagelijks leven en persoonlijke doelen. Bij onze 24-uursbegeleiding is ’s nachts een slaapdienst aanwezig.",
      },
      {
        label: "Wat je kunt oefenen",
        text: "Dagritme, school of werk, verzorging, koken, huishoudelijke taken, omgaan met geld en contact met anderen. De doelen verschillen per jongere.",
      },
      {
        label: "Samen volgen",
        text: "Met je aanspreekpunt bespreek je wat lukt en wat anders nodig is. Ouders, naasten en professionals denken mee waar dat passend en toegestaan is.",
      },
    ],
  },
  {
    id: "ambulant",
    label: "Ambulante begeleiding",
    title: "Steun in je eigen omgeving",
    href: "/ambulante-begeleiding",
    linkLabel: "Lees over ambulante begeleiding",
    fields: [
      {
        label: "Voor wie",
        text: "Jongeren van 12 tot 23 jaar die ondersteuning nodig hebben bij het dagelijks functioneren in hun eigen omgeving.",
      },
      {
        label: "Waar",
        text: "Bijvoorbeeld thuis of in de wijk. Bespreek met ons of begeleiding in jouw woonplaats mogelijk is.",
      },
      {
        label: "Begeleiding",
        text: "Praktische ondersteuning die aansluit op jouw hulpvraag. Contactmomenten, intensiteit en bereikbaarheid spreken we vooraf af; dit is geen woon- of nachtdienst.",
      },
      {
        label: "Wat je kunt oefenen",
        text: "Een weekplanning maken, afspraken bijhouden, post en geld overzien, je huishouden organiseren en sociale contacten onderhouden.",
      },
      {
        label: "Samen volgen",
        text: "We bespreken je doelen, de passende ondersteuning en wie betrokken zijn. Bij evaluaties bekijken we samen wat helpt en welke stap volgt.",
      },
    ],
  },
];

export const fitDiscussion = {
  title: "Wat heb jij nodig om verder te kunnen?",
  text: "Een woonplek of een leeftijd alleen bepaalt niet of begeleiding past. We bespreken je hulpvraag, daginvulling, omgeving en hoeveel ondersteuning nodig is. Vertel ook welke hulp al betrokken is.",
  boundary:
    "Onze begeleiding is geen vervanging voor specialistische behandeling. Als er meer of andere ondersteuning nodig is, bespreek je dit met je gemeente of verwijzer. Een eerste vraag geeft nog geen toezegging over hulp, financiering of een plek.",
};

export const extraGuidanceSearchText: Record<string, string> = {
  "/zorg-en-begeleiding": [
    ...guidanceOptions.flatMap(option => [
      option.label,
      option.title,
      ...option.fields.flatMap(field => [field.label, field.text]),
    ]),
    fitDiscussion.title,
    fitDiscussion.text,
    fitDiscussion.boundary,
  ].join(" "),
};

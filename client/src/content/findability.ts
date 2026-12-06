export const popularTopics = [
  { label: "Kamers en studio", href: "/wonen-en-studios" },
  { label: "Eerste contact", href: "/contact" },
  { label: "18 jaar en dan?", href: "/18-jaar-en-dan" },
  { label: "Onze werkwijze", href: "/werkwijze" },
  { label: "MBO- en HBO-stages", href: "/werken-bij#stages" },
  { label: "Een dag bij Zorgkompas", href: "/een-dag-bij-zorgkompas" },
];

export const eighteenStartRoutes = [
  {
    title: "Nog geen 18? Begin met vooruitkijken.",
    text: "Maak je wensen voor wonen, school en ondersteuning bespreekbaar. Een toekomstplan helpt om samen de volgende stap te kiezen.",
    href: "#toekomstplan",
    label: "Begin met je toekomstplan",
  },
  {
    title: "Bijna 18 of al volwassen? Controleer het vervolg.",
    text: "Bespreek welke ondersteuning nodig blijft en wie de zorgroute regelt. Controleer daarnaast je zorgverzekering en geldzaken.",
    href: "#ondersteuning-na-18",
    label: "Bekijk ondersteuning na 18",
  },
];

export const preparationChecklist = [
  {
    title: "Wat wil je regelen?",
    text: "Kies één onderwerp dat nu belangrijk is, bijvoorbeeld wonen, school of je verzekering.",
  },
  {
    title: "Wie denkt mee?",
    text: "Spreek af wie helpt bij het begrijpen en uitvoeren van die stap.",
  },
  {
    title: "Wanneer is het nodig?",
    text: "Controleer een eventuele termijn bij de gemeente, verzekeraar of andere betrokken organisatie.",
  },
  {
    title: "Wat is de volgende afspraak?",
    text: "Zet de vervolgstap en een moment om samen terug te kijken in je eigen planning.",
  },
];

export const extraFindabilitySearchText: Record<string, string> = {
  "/zoeken": popularTopics.map(item => item.label).join(" "),
  "/18-jaar-en-dan": [
    ...eighteenStartRoutes.flatMap(item => [item.title, item.text, item.label]),
    "Maak je volgende stap klein",
    ...preparationChecklist.flatMap(item => [item.title, item.text]),
    "Begeleiding bij wonen of in je eigen omgeving",
  ].join(" "),
};

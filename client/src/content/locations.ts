export type Woonlocatie = {
  id: "de-linde" | "de-eik";
  name: string;
  city: string;
  href: "/locaties/de-linde" | "/locaties/de-eik";
  roomCount: number;
  studioCount: number | null;
  summary: string;
  description: string;
  features: { title: string; text: string }[];
};

export const woonlocaties: Woonlocatie[] = [
  {
    id: "de-linde",
    name: "De Linde",
    city: "Babberich",
    href: "/locaties/de-linde",
    roomCount: 6,
    studioCount: 3,
    summary:
      "De Linde in Babberich: 3 kamers in de woongroep op de begane grond en 3 studio’s op de eerste verdieping.",
    description:
      "De Linde is een kleinschalige woonlocatie in Babberich. Op de begane grond bevinden zich de woongroep, een gemeenschappelijke woonkamer, keuken en drie slaapkamers. Op de eerste verdieping zijn drie studio’s. Samen bespreken we of deze woonomgeving en begeleiding bij jouw situatie passen.",
    features: [
      {
        title: "3 kamers op de begane grond",
        text: "Van de 6 woonruimtes in De Linde zijn er 3 kamers op de begane grond.",
      },
      {
        title: "3 studio’s op de eerste verdieping",
        text: "De andere 3 woonruimtes van De Linde zijn studio’s op de eerste verdieping.",
      },
    ],
  },
  {
    id: "de-eik",
    name: "De Eik",
    city: "Arnhem",
    href: "/locaties/de-eik",
    roomCount: 3,
    studioCount: 1,
    summary:
      "3 kamers in Arnhem, waaronder 1 zelfstandige studio met een eigen badkamer en toilet.",
    description:
      "De Eik ligt in de Arnhemse wijk Statenkwartier, aan de oostzijde van het centrum. De woonlocatie heeft 3 kamers in totaal. Eén daarvan is een zelfstandige studio met een eigen badkamer en toilet. Samen bespreken we of deze woonomgeving en de benodigde begeleiding bij jouw situatie passen.",
    features: [
      {
        title: "3 kamers in totaal",
        text: "De Eik heeft 3 kamers in totaal, inclusief de zelfstandige studio.",
      },
      {
        title: "1 zelfstandige studio met een eigen badkamer en toilet",
        text: "De zelfstandige studio heeft een eigen badkamer en toilet en is één van de 3 kamers in De Eik.",
      },
    ],
  },
];

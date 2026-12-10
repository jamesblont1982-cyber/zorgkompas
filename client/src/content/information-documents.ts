export type InformationLink = {
  title: string;
  description: string;
  href: string;
  label: string;
  kind: "external" | "internal" | "download";
};

export type InformationCategory = {
  id: string;
  title: string;
  description: string;
  icon: "youth" | "family" | "rights" | "documents";
  links: InformationLink[];
};

export const informationCategories: InformationCategory[] = [
  {
    id: "kennisplein",
    title: "Kennisplein: alle externe informatie op één plek",
    description:
      "Zoek betrouwbare informatie en organisaties per thema, doelgroep of onderwerp.",
    icon: "youth",
    links: [
      {
        title: "Kennisplein",
        description:
          "Bekijk de acht themacategorieën, zoek op onderwerp en filter op doelgroep.",
        href: "/kennisplein",
        label: "Naar het Kennisplein",
        kind: "internal",
      },
    ],
  },
  {
    id: "zorgkompas-documenten",
    title: "Documenten van Zorgkompas Groep",
    description:
      "Bestaande informatie van Zorgkompas Groep die u online kunt lezen of openen.",
    icon: "documents",
    links: [
      {
        title: "Privacyverklaring",
        description:
          "Lees hoe Zorgkompas Groep omgaat met persoonsgegevens en privacyvragen.",
        href: "/privacy",
        label: "Lees de privacyverklaring",
        kind: "internal",
      },
      {
        title: "Klachtenregeling en onafhankelijke steun",
        description:
          "Bekijk de bestaande uitleg over klachtenroutes en onafhankelijke ondersteuning.",
        href: "/klachten",
        label: "Lees de klachteninformatie",
        kind: "internal",
      },
      {
        title: "Aanmeldfactsheet",
        description:
          "Bestaande factsheet met informatie over begeleiding, woonlocaties en eerste contact.",
        href: "/downloads/zorgkompas-aanmeldfactsheet.pdf",
        label: "Open de PDF-factsheet",
        kind: "download",
      },
    ],
  },
];

export const informationIntro = [
  "Bij Zorgkompas Groep vinden we het belangrijk dat jongeren, ouders en familie snel bij betrouwbare informatie komen.",
  "Het Kennisplein is daarom de centrale plek voor externe organisaties en officiële informatie. U kunt daar zoeken op thema, doelgroep of onderwerp.",
  "Op deze route vindt u daarnaast de eigen documenten en vaste informatie van Zorgkompas Groep.",
];

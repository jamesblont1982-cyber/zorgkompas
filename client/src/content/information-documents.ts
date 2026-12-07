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
    id: "jongeren",
    title: "Voor jongeren",
    description:
      "Betrouwbare plekken voor vragen, steun, gezondheid en je rechten.",
    icon: "youth",
    links: [
      {
        title: "Jeugdstem",
        description:
          "Onafhankelijke informatie, advies en ondersteuning voor kinderen, jongeren en ouders in de jeugdzorg.",
        href: "https://jeugdstem.nl/",
        label: "Bezoek Jeugdstem",
        kind: "external",
      },
      {
        title: "De Kindertelefoon",
        description:
          "Gratis en anoniem bellen of chatten met iemand die naar u luistert.",
        href: "https://www.kindertelefoon.nl/",
        label: "Bezoek De Kindertelefoon",
        kind: "external",
      },
      {
        title: "JouwGGD",
        description:
          "Informatie en anonieme vragen over gezondheid, ontwikkeling en het dagelijks leven.",
        href: "https://www.jouwggd.nl/",
        label: "Bezoek JouwGGD",
        kind: "external",
      },
      {
        title: "Villa Pinedo",
        description:
          "Informatie en steun voor kinderen en jongeren met gescheiden ouders.",
        href: "https://www.villapinedo.nl/",
        label: "Bezoek Villa Pinedo",
        kind: "external",
      },
    ],
  },
  {
    id: "ouders-familie",
    title: "Voor ouders en familie",
    description:
      "Uitleg over opvoeden, jeugdhulp, ondersteuning en veiligheid.",
    icon: "family",
    links: [
      {
        title: "Nederlands Jeugdinstituut",
        description:
          "Kennis over opgroeien, opvoeding, gedrag, ontwikkeling en jeugdhulp.",
        href: "https://www.nji.nl/",
        label: "Bezoek het NJi",
        kind: "external",
      },
      {
        title: "Rijksoverheid – Jeugdhulp",
        description:
          "Officiële informatie over jeugdhulp, hulp vinden en de rol van de overheid.",
        href: "https://www.rijksoverheid.nl/onderwerpen/jeugdhulp",
        label: "Bekijk Rijksoverheid – Jeugdhulp",
        kind: "external",
      },
      {
        title: "Regelhulp",
        description:
          "Een wegwijzer van de overheid naar zorg en ondersteuning.",
        href: "https://www.regelhulp.nl/",
        label: "Bezoek Regelhulp",
        kind: "external",
      },
      {
        title: "Veilig Thuis",
        description:
          "Informatie en advies bij huiselijk geweld, kindermishandeling en onveilige situaties.",
        href: "https://veiligthuis.nl/",
        label: "Bezoek Veilig Thuis",
        kind: "external",
      },
    ],
  },
  {
    id: "rechten-privacy-kwaliteit",
    title: "Rechten, privacy, klachten en kwaliteit",
    description:
      "Onafhankelijke informatie over toezicht, persoonsgegevens, klachten en professionele kwaliteit.",
    icon: "rights",
    links: [
      {
        title: "Inspectie Gezondheidszorg en Jeugd",
        description:
          "Informatie over toezicht op goede en veilige zorg en jeugdhulp.",
        href: "https://www.igj.nl/",
        label: "Bezoek de IGJ",
        kind: "external",
      },
      {
        title: "Autoriteit Persoonsgegevens",
        description:
          "Informatie over privacy, persoonsgegevens en de bescherming van uw gegevens.",
        href: "https://autoriteitpersoonsgegevens.nl/",
        label: "Bezoek de Autoriteit Persoonsgegevens",
        kind: "external",
      },
      {
        title: "Nationale Ombudsman",
        description:
          "Algemene informatie over klachten en problemen met overheidsinstanties.",
        href: "https://www.nationaleombudsman.nl/",
        label: "Bezoek de Nationale Ombudsman",
        kind: "external",
      },
      {
        title: "Stichting Kwaliteitsregister Jeugd",
        description:
          "Informatie over registratie en professioneel toezicht op jeugdprofessionals.",
        href: "https://skjeugd.nl/",
        label: "Bezoek SKJ",
        kind: "external",
      },
      {
        title: "Raad voor de Kinderbescherming",
        description:
          "Informatie over kinderbescherming en de taken van de Raad.",
        href: "https://www.kinderbescherming.nl/",
        label: "Bezoek de Raad voor de Kinderbescherming",
        kind: "external",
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
      {
        title: "Kennis & downloads",
        description:
          "Bekijk de bestaande informatiepagina met uitleg en beschikbare downloads.",
        href: "/kennisplein",
        label: "Naar Kennis & downloads",
        kind: "internal",
      },
    ],
  },
];

export const informationIntro = [
  "Bij Zorgkompas Groep vinden we het belangrijk dat jongeren, ouders en familie goed geïnformeerd zijn.",
  "Op deze pagina vindt u betrouwbare informatie over jeugdhulp, rechten, veiligheid, gezondheid, privacy en ondersteuning.",
  "U vindt hier ook bestaande informatie van Zorgkompas Groep en links naar onafhankelijke organisaties en officiële instanties.",
];

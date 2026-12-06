export const safeContactNote =
  "Deel geen dossier, BSN of medische informatie via gewone e-mail of WhatsApp.";

export const firstContactNote =
  "Eerste contact is nog geen formele aanmelding of toezegging van een plek.";

export const formalPaths = new Set([
  "/voor-ouders",
  "/voor-verwijzers",
  "/aanmelden",
  "/locaties",
  "/locaties/de-linde",
  "/locaties/de-eik",
  "/contact",
  "/privacy",
  "/klachten",
  "/toegankelijkheid",
]);

export const contactPrompts: Record<
  string,
  { heading: string; label: string }
> = {
  "/zorg-en-begeleiding": {
    heading: "Welke begeleiding past bij jou?",
    label: "Bespreek je vraag",
  },
  "/24-uursbegeleiding": {
    heading: "Overleg over een woonplek",
    label: "Bespreek een woonplek",
  },
  "/ambulante-begeleiding": {
    heading: "Steun in jouw omgeving",
    label: "Vraag naar de mogelijkheden",
  },
  "/wonen-en-studios": {
    heading: "Een kamer of studio bespreken",
    label: "Overleg over een woonplek",
  },
  "/over-ons": {
    heading: "Maak kennis met Zorgkompas",
    label: "Neem contact op",
  },
  "/werkwijze": {
    heading: "Meer over onze begeleiding",
    label: "Stel je vraag",
  },
  "/voor-jongeren": {
    heading: "Waar wil jij hulp bij?",
    label: "Stel je vraag",
  },
  "/voor-ouders": {
    heading: "Bespreek uw vragen",
    label: "Neem contact op",
  },
  "/voor-verwijzers": {
    heading: "Bespreek een aanmelding",
    label: "Overleg over een jongere",
  },
  "/aanmelden": {
    heading: "Begin met een eerste overleg",
    label: "Neem contact op",
  },
  "/locaties": {
    heading: "Welke woonlocatie past?",
    label: "Bespreek een kennismaking",
  },
  "/kwaliteit": {
    heading: "Vragen over kwaliteit?",
    label: "Stel je vraag",
  },
  "/een-dag-bij-zorgkompas": {
    heading: "Wat wil jij leren in het dagelijks leven?",
    label: "Bespreek je vraag",
  },
  "/ons-team": {
    heading: "Een vraag aan Zorgkompas?",
    label: "Bekijk onze contactmogelijkheden",
  },
};

export const PORTAL_DOCUMENT_CATEGORIES = [
  "Protocollen",
  "Werkinstructies",
  "Medicatie",
  "Veiligheid en BHV",
  "Formulieren",
  "Personeelsinformatie",
  "Kwaliteit en HKZ",
] as const;

export type PortalDocumentCategory = (typeof PORTAL_DOCUMENT_CATEGORIES)[number];

export const PORTAL_TRAINING_CATEGORIES = [
  "BHV",
  "EHBO",
  "Medicatie",
  "Agressiehantering",
  "Meldcode",
  "Opleiding",
  "Training",
  "Overige certificaten",
] as const;

export type PortalTrainingCategory = (typeof PORTAL_TRAINING_CATEGORIES)[number];

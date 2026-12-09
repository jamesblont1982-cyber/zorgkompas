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

export type PortalDocumentSection = "documenten" | "medicatie" | "opleidingen";

/** Keeps admin upload feedback and employee subpage filtering aligned. */
export function getPortalDocumentSection(category: string, title: string): PortalDocumentSection {
  if (category === "Medicatie") return "medicatie";
  if (category === "Personeelsinformatie" && /opleiding|scholing/i.test(title)) return "opleidingen";
  return "documenten";
}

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

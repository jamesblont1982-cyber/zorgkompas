import type { AssistantLanguage } from "./assistantUiCopy";

export type KnowledgeCategory =
  | "algemeen"
  | "zorgaanbod"
  | "locaties"
  | "werkwijze"
  | "doelgroepen"
  | "aanmelden"
  | "achttien-plus"
  | "kwaliteit-privacy"
  | "team-werken"
  | "contact";

export type KnowledgeAudience = "jongeren" | "ouders" | "verwijzers" | "alle";

export type LocalizedText = Record<AssistantLanguage, string>;

export type KnowledgeLink = {
  href: string;
  label: LocalizedText;
};

export type KnowledgeEntry = {
  id: string;
  category: KnowledgeCategory;
  audiences: readonly KnowledgeAudience[];
  /** Datum van laatste actualiteitscontrole (YYYY-MM-DD) */
  verifiedAt: string;
  /** Exacte interne website-routes en/of officiele documentpaden waarop dit item is gebaseerd */
  sourcePaths: readonly string[];
  title: LocalizedText;
  /** Korte, begrijpelijke, feitelijk gecontroleerde kernuitleg per taal */
  answer: LocalizedText;
  /** Optionele vervolgvraag of praktische aandachtspunt-regel per taal */
  followUpNote?: LocalizedText;
  /** Gecontroleerde bronlinks binnen de website of officiele downloads */
  links: readonly KnowledgeLink[];
  /** Zoektermen, synoniemen en spreektaal in NL, EN, AR en TR voor Fase 3 */
  keywords: readonly string[];
  /** Voorbeeldvragen die door dit kennisbank-item worden beantwoord */
  sampleQuestions: readonly string[];
  /** Verplichte inhoudelijke grenzen die nooit overschreden mogen worden */
  boundaries?: readonly string[];
};

export type GuardrailId =
  | "sensitive-data"
  | "medical-diagnosis"
  | "availability-placement"
  | "tariffs-funding"
  | "crisis-safety"
  | "unverified-claims";

export type KnowledgeGuardrail = {
  id: GuardrailId;
  title: string;
  description: string;
  /** Patronen of trefwoorden die in Fase 3 direct deze veiligheidsreactie activeren */
  triggerKeywords: readonly string[];
  /** Gecontroleerde, veilige reactie per taal */
  response: LocalizedText;
  links: readonly KnowledgeLink[];
};

export type VerifiedSourceRecord = {
  path: string;
  label: string;
  type: "pagina" | "document";
  checkedAt: string;
  status: "gecontroleerd-actueel";
  coveredByEntryIds: readonly string[];
  notes?: string;
};

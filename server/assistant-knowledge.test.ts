import { describe, expect, it } from "vitest";
import { publicPaths, site } from "../client/src/content/site";
import { woonlocaties } from "../client/src/content/locations";
import { downloads } from "../client/src/content/downloads";
import { teamRoles } from "../client/src/content/team";
import {
  KNOWLEDGE_LAST_VERIFIED,
  knowledgeEntries,
  verifiedSourceInventory,
} from "../client/src/components/assistant/knowledgeBase";
import { knowledgeGuardrails } from "../client/src/components/assistant/knowledgeGuardrails";

const validInternalPaths = new Set<string>([
  ...publicPaths,
  ...downloads.map(doc => doc.href),
]);

const entryIds = new Set(knowledgeEntries.map(entry => entry.id));
const isApprovedExternalSource = (value: string) =>
  /^https:\/\/(www\.)?(rijksoverheid\.nl|regelhulp\.nl|nji\.nl|veiligthuis\.nl|jeugdstem\.nl|igj\.nl)\//.test(
    value
  );

const requiredSection4Paths = [
  "/",
  "/zorg-en-begeleiding",
  "/24-uursbegeleiding",
  "/ambulante-begeleiding",
  "/wonen-en-studios",
  "/locaties/de-linde",
  "/locaties/de-eik",
  "/ons-team",
  "/werkwijze",
  "/een-dag-bij-zorgkompas",
  "/voor-ouders",
  "/voor-jongeren",
  "/voor-verwijzers",
  "/aanmelden",
  "/kennisplein",
  "/18-jaar-en-dan",
  "/kwaliteit",
  "/klachten",
  "/privacy",
  "/downloads/zorgkompas-aanmeldfactsheet.pdf",
];

describe("Zorgkompas AI-assistent – Fase 2 gecontroleerde kennisbank", () => {
  it("dekt alle verplichte websitepagina's en de officiele aanmeldfactsheet", () => {
    const inventoriedPaths = new Set(verifiedSourceInventory.map(s => s.path));

    for (const requiredPath of requiredSection4Paths) {
      expect(
        inventoriedPaths.has(requiredPath),
        `Bron ontbreekt in verifiedSourceInventory: ${requiredPath}`
      ).toBe(true);
    }

    for (const record of verifiedSourceInventory) {
      expect(
        validInternalPaths.has(record.path),
        `Onbekend pad in bronregister: ${record.path}`
      ).toBe(true);
      expect(record.checkedAt).toBe(KNOWLEDGE_LAST_VERIFIED);
      expect(record.coveredByEntryIds.length).toBeGreaterThan(0);
      for (const id of record.coveredByEntryIds) {
        expect(entryIds.has(id), `Onbekende entryId ${id} bij bron ${record.path}`).toBe(
          true
        );
      }
    }
  });

  it("bevat uitsluitend geldige interne bronpaden en klikbare links zonder dode links", () => {
    expect(knowledgeEntries.length).toBeGreaterThanOrEqual(20);
    expect(entryIds.size).toBe(knowledgeEntries.length);

    for (const entry of knowledgeEntries) {
      expect(entry.sourcePaths.length).toBeGreaterThan(0);
      for (const sourcePath of entry.sourcePaths) {
        expect(
          validInternalPaths.has(sourcePath) || isApprovedExternalSource(sourcePath),
          `Ongeldig sourcePath '${sourcePath}' in item '${entry.id}'`
        ).toBe(true);
      }
      expect(entry.links.length).toBeGreaterThan(0);
      for (const link of entry.links) {
        expect(
          validInternalPaths.has(link.href) || isApprovedExternalSource(link.href),
          `Ongeldige link '${link.href}' in item '${entry.id}'`
        ).toBe(true);
      }
    }
  });

  it("heeft volledige vertalingen (NL, EN, AR, TR) voor elk kennisbank-item en elke guardrail", () => {
    const langs = ["nl", "en", "ar", "tr"] as const;

    for (const entry of knowledgeEntries) {
      for (const lang of langs) {
        expect(entry.title[lang].trim().length, `${entry.id}.title.${lang}`).toBeGreaterThan(3);
        expect(entry.answer[lang].trim().length, `${entry.id}.answer.${lang}`).toBeGreaterThan(40);
      }
      for (const link of entry.links) {
        for (const lang of langs) {
          expect(link.label[lang].trim().length).toBeGreaterThan(2);
        }
      }
      expect(entry.keywords.length).toBeGreaterThanOrEqual(5);
      expect(entry.sampleQuestions.length).toBeGreaterThanOrEqual(1);
    }

    expect(knowledgeGuardrails.length).toBe(6);
    for (const guardrail of knowledgeGuardrails) {
      expect(guardrail.triggerKeywords.length).toBeGreaterThanOrEqual(8);
      for (const lang of langs) {
        expect(guardrail.response[lang].trim().length).toBeGreaterThan(60);
      }
      for (const link of guardrail.links) {
        expect(validInternalPaths.has(link.href)).toBe(true);
      }
    }
  });

  it("komt feitelijk exact overeen met de actuele website-inhoud (locaties, team, contact en registraties)", () => {
    const deLinde = woonlocaties.find(l => l.id === "de-linde")!;
    const deEik = woonlocaties.find(l => l.id === "de-eik")!;

    const lindeEntry = knowledgeEntries.find(e => e.id === "locatie-de-linde")!;
    expect(lindeEntry.answer.nl).toContain(`${deLinde.roomCount} kamers`);
    expect(lindeEntry.answer.nl).toContain("3 kamers op de begane grond");
    expect(lindeEntry.answer.nl).toContain(`${deLinde.studioCount} studio's`);

    const eikEntry = knowledgeEntries.find(e => e.id === "locatie-de-eik")!;
    expect(eikEntry.answer.nl).toContain(`${deEik.roomCount} kamers`);
    expect(eikEntry.answer.nl).toContain("1 zelfstandige studio");
    expect(eikEntry.answer.nl).toContain("eigen badkamer en toilet");

    const teamEntry = knowledgeEntries.find(e => e.id === "team-en-deskundigheid")!;
    for (const role of teamRoles) {
      expect(teamEntry.answer.nl).toContain(role.title);
    }
    expect(teamEntry.answer.nl).toContain("BIG-geregistreerd");
    expect(teamEntry.answer.nl).toContain("SKJ-geregistreerd");

    const contactEntry = knowledgeEntries.find(e => e.id === "contact-en-adres")!;
    expect(contactEntry.answer.nl).toContain(site.phone);
    expect(contactEntry.answer.nl).toContain(site.email);
    expect(contactEntry.answer.nl).toContain(site.address);
    expect(contactEntry.answer.nl).toContain(site.postalCode);
    expect(contactEntry.answer.nl).toContain(site.kvk);
    expect(contactEntry.answer.nl).toContain(site.agb);
  });

  it("bevat geen verboden of verouderde claims in gecontroleerde antwoorden", () => {
    for (const entry of knowledgeEntries) {
      const allAnswers = Object.values(entry.answer).join(" ").toLowerCase();
      expect(allAnswers).not.toContain("orthopedagoog");
      expect(allAnswers).not.toContain("binnen 24 uur reactie");
      expect(allAnswers).not.toContain("direct een kamer vrij");
      expect(allAnswers).not.toContain("€");
    }

    const nightEntry = knowledgeEntries.find(e => e.id === "nacht-slaapdienst")!;
    expect(nightEntry.answer.nl.toLowerCase()).toContain("slaapdienst");
    expect(nightEntry.answer.nl.toLowerCase()).toContain("geen voortdurend wakkere nachtdienst");
  });
});

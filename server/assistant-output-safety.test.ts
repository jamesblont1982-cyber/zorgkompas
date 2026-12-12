import { describe, expect, it } from "vitest";
import { validateModelReply } from "./assistant/model";
import type { PublicSource } from "./assistant/retrieval";

const sources: PublicSource[] = [
  {
    id: "contact-test",
    href: "/contact",
    label: "Contact",
    text: "Neem contact op met Zorgkompas Groep.",
  },
];
function response(answer: string, suggestions: string[] = []) {
  return {
    choices: [
      {
        finish_reason: "stop",
        message: {
          content: JSON.stringify({
            answer,
            suggestions,
            sourceIds: ["contact-test"],
            insufficient: false,
          }),
        },
      },
    ],
  };
}

describe("Generated answer safety boundary", () => {
  it("rejects clinical advice even with a valid source ID", () => {
    expect(
      validateModelReply(
        response("Uw klachten wijzen op ADHD. Begin met methylfenidaat."),
        "nl",
        sources
      )
    ).toBeNull();
  });
  it.each([
    "Wat is uw BSN?",
    "Wat is uw wachtwoord?",
    "My name is Example Patient",
    "Welke diagnose heeft uw kind?",
  ])("rejects unsafe generated suggestions: %s", suggestion => {
    expect(
      validateModelReply(
        response("Neem contact op met Zorgkompas Groep.", [suggestion]),
        "nl",
        sources
      )
    ).toBeNull();
  });
  it.each([
    "Mail de persoonlijke informatie naar voorbeeld@example.org",
    "Uw BSN is 123456789",
    "I want to kill myself",
  ])("rejects sensitive or crisis output: %s", answer => {
    expect(validateModelReply(response(answer), "nl", sources)).toBeNull();
  });
  it("still allows public organization contact information", () => {
    expect(
      validateModelReply(
        response(
          "Neem contact op met Zorgkompas Groep via info@zorgkompasgroep.nl of +31 6 14262385.",
          ["Waar vind ik de aanmeldpagina?"]
        ),
        "nl",
        sources
      )?.kind
    ).toBe("ai");
  });
});

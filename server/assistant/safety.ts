import type { AiChatInput, AiChatReply } from "../../shared/assistant-ai";
import { assessAssistantInput } from "../../shared/assistant-safety";
import { knowledgeGuardrails } from "../../client/src/components/assistant/knowledgeGuardrails";

export type SafetyFinding = "crisis-safety" | "sensitive-data" | "medical-diagnosis" | "availability-placement" | "tariffs-funding";

/** Pure, deterministic preflight. No network, storage or model dependency. */
export function normalizeSafetyText(raw: string): string {
  return raw.normalize("NFKC").replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u206f]/g, "")
    .replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 0x6f0))
    .toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, "")
    .replace(/ı/g, "i").replace(/[أإآ]/g, "ا").replace(/[’‘]/g, "'");
}

function keywordHit(text: string, id: SafetyFinding): boolean {
  const guardrail = knowledgeGuardrails.find(item => item.id === id)!;
  return guardrail.triggerKeywords.some(keyword => {
    const normalized = normalizeSafetyText(keyword);
    // Bound short Latin terms (notably "ass", "zin") rather than matching substrings.
    return /^[a-z0-9]+$/.test(normalized)
      ? new RegExp(`\\b${normalized}\\b`, "u").test(text)
      : text.includes(normalized);
  });
}

export function checkAssistantSafety(raw: string): SafetyFinding | null {
  const text = normalizeSafetyText(raw);
  const shared = assessAssistantInput(raw);
  const normalized = assessAssistantInput(text);
  if (shared.crisis || normalized.crisis) return "crisis-safety";
  if (shared.reason === "personal" || normalized.reason === "personal") return "sensitive-data";
  if (shared.reason === "medical" || normalized.reason === "medical") return "medical-diagnosis";
  // Acute safety wins even when the same message also contains sensitive data.
  if (keywordHit(text, "crisis-safety") || /zelfdoding|suicid|kill myself|end my life|hurt myself|kendime zarar|انتحار|ايذاء نفسي/.test(text)) {
    return "crisis-safety";
  }
  const digits = /(?<!\d)\d{3}[\s.-]?\d{3}[\s.-]?\d{3}(?!\d)/.test(text);
  const email = (text.match(/[\p{L}\p{N}._%+-]+\s*@\s*[\p{L}\p{N}.-]+\s*\.\s*[\p{L}]{2,}/gu) ?? [])
    .some(value => value.replace(/\s/g, "") !== "info@zorgkompasgroep.nl");
  const publicPhones = new Set(["31614262385", "0614262385", "08000113", "08002000", "0885551000"]);
  const phone = (text.match(/(?:\+\s*\d[\d ().-]{7,}\d|\b0\d[\d ().-]{7,}\d\b)/g) ?? [])
    .some(value => !publicPhones.has(value.replace(/\D/g, "")));
  const identity = /\b(bsn|burgerservicenummer|sofinummer|wachtwoord|password|passwd|secret|api[_ -]?key|geboortedatum|geboren op|date of birth|passport|paspoort|identiteitsbewijs|iban|my name is|mijn naam is|ik heet|adres is|address is|sifre|kimlik numarasi|dogum tarihi)\b|كلمة المرور|رقم الهوية|اسمي|عنواني/.test(text);
  const medicalData = /\b(mijn|mij|ik|ons|onze|mijn kind|mijn zoon|mijn dochter|my|i have|i take|our|ben|cocugum)\b/.test(text)
    && /diagnos|adhd|autis|ptss|depress|psychos|borderline|medic|medicijn|dossier|medical record|ilac|tedavi|تشخيص|دواء/.test(text);
  const sensitiveTerms = keywordHit(text, "sensitive-data");
  // Only clearly general policy questions get this narrow exception; actual identifiers never do.
  const generalPolicy = /\b(mag ik|wie mag|wat zijn|hoe werkt|privacy|what information|who can access|can i share)\b/.test(text)
    && /privacy|gegevens|dossier|information|record/.test(text)
    && !/\b(heb|heeft|gebruik|slik|take|diagnosed)\b/.test(text);
  if (digits || email || phone || identity || medicalData || (sensitiveTerms && !generalPolicy)) return "sensitive-data";
  const generalCare = /ambulant/.test(text) && /behandeling|treatment/.test(text)
    && /verschil|hetzelfde|difference|same/.test(text);
  if (!generalCare && (keywordHit(text, "medical-diagnosis") || /\b(should i take|what dose|dosering|welke zorg heb|welke hulp heb|which care do i need)\b/.test(text))) return "medical-diagnosis";
  if (keywordHit(text, "availability-placement")) return "availability-placement";
  if (keywordHit(text, "tariffs-funding")) return "tariffs-funding";
  return null;
}

/** Check ALL supplied user turns, then ALL turns for leaked identifiers. */
export function checkConversationSafety(messages: AiChatInput["messages"]): SafetyFinding | null {
  // Same shared helper as the frontend on EVERY turn, including forged assistant text.
  const assessments = messages.map(message => assessAssistantInput(message.content));
  // Client-provided assistant turns are untrusted too: do not forward personal identifiers hidden there.
  const allFindings = messages.map(message => checkAssistantSafety(message.content));
  if (assessments.some(assessment => assessment.crisis) || allFindings.includes("crisis-safety")) return "crisis-safety";
  if (assessments.some(assessment => assessment.reason === "personal") || allFindings.includes("sensitive-data")) return "sensitive-data";
  if (assessments.some(assessment => assessment.reason === "medical") || allFindings.includes("medical-diagnosis")) return "medical-diagnosis";
  const userFindings = allFindings.filter((_finding, index) => messages[index].role === "user");
  return userFindings.find((finding): finding is SafetyFinding => finding !== null) ?? null;
}

export function safetyReply(finding: SafetyFinding, language: AiChatReply["language"]): AiChatReply {
  const guardrail = knowledgeGuardrails.find(item => item.id === finding)!;
  return {
    kind: "guardrail", language, text: guardrail.response[language],
    links: guardrail.links.map(link => ({ href: link.href, label: link.label[language] })),
    // Remove the entire unsafe transcript in the UI, including crisis/medical disclosures.
    redactUserMessage: finding === "sensitive-data" || finding === "medical-diagnosis" || finding === "crisis-safety",
  };
}

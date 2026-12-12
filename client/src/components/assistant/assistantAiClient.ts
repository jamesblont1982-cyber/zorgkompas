import { AI_LIMITS, type AiChatInput } from "../../../../shared/assistant-ai";
import {
  assessAssistantInput,
  type AssistantInputAssessment,
} from "../../../../shared/assistant-safety";
import { answerAssistantQuestion } from "./assistantEngine";
import type { AssistantLanguage, AssistantLink } from "./assistantUiCopy";

export type AiHistoryMessage = AiChatInput["messages"][number];

/** Additional precautionary browser checks; the shared checker is always authoritative too. */
export function assessClientAssistantInput(
  input: string
): AssistantInputAssessment {
  const normalized = input
    .normalize("NFKC")
    .replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, "");
  const shared = assessAssistantInput(normalized);
  const crisis =
    shared.crisis ||
    /\b(su[iï]cidaal|suicidal|ik wil dood|ik wil sterven|mezelf doden|kill myself|end my life|kendimi öldür)\b|أقتل نفسي|اقتل نفسي/iu.test(
      normalized
    );
  const labelledContact =
    /\b(?:telefoon|tel|phone|mobile|mobiel|telefon|cep telefonu|adres|address|e[- ]?mail)\s*(?:is|:|=)?\s*(?:\+?\d[\d ()+.-]{5,}\d|[^\s@]+@[^\s@]+\.[^\s@]+)/iu.test(
      normalized
    );
  const obfuscatedEmail =
    /\S+\s*(?:\[at\]|\(at\))\s*\S+\s*(?:\[dot\]|\(dot\))\s*\p{L}{2,}/iu.test(
      normalized
    );
  const explicitName =
    /\b(?:naam|name|ad[ıi]|isim)\s*[:=]\s*\p{L}{2,}|\b(?:my address is|mijn adres is|adresim)\s+\S+|(?:اسمي|إسمي|عنواني)\s+\S+/iu.test(
      normalized
    );
  const introducedName = normalized.match(
    /\b(?:ik ben|i am|i'm)\s+([\p{L}'’-]{2,})/iu
  )?.[1];
  const familyName =
    /\b(?:[Mm]ijn (?:zoon|dochter|kind|partner)|[Mm]y (?:son|daughter|child|partner)|[Çç]ocuğum|[Oo]ğlum|[Kk]ızım)\s+\p{Lu}[\p{L}'’-]+/u.test(
      normalized
    );
  const likelyName = Boolean(
    introducedName &&
      /^\p{Lu}/u.test(introducedName) &&
      !/^(?:jongere|ouder|verwijzer|young|parent|referrer|looking|interested|zorgkompas)$/iu.test(
        introducedName
      )
  );
  const credential =
    /\b(?:passwort|parola|şifre|sifre|access token|bearer|secret|pincode)\b|\bsk-[\w-]{12,}|كلمة المرور/iu.test(
      normalized
    );
  const medical =
    shared.reason === "medical" ||
    /\b(?:diabetes|depressie|depression|schizofrenie|schizophrenia|epilepsie|epilepsy|sertraline|quetiapine|methylfenidaat|risperidon|fluoxetine|antidepressiva)\b/iu.test(
      normalized
    );
  const personal =
    shared.redact ||
    labelledContact ||
    obfuscatedEmail ||
    explicitName ||
    familyName ||
    likelyName ||
    credential;
  if (crisis)
    return {
      blocked: true,
      crisis: true,
      redact: true,
      reason: "crisis",
    };
  if (personal)
    return { blocked: true, crisis: false, redact: true, reason: "personal" };
  if (medical)
    return { blocked: true, crisis: false, redact: true, reason: "medical" };
  return shared;
}

/** Never mix display/local history with the AI transcript. Re-screen every older turn. */
export function boundedAiHistory(
  history: readonly AiHistoryMessage[],
  question: string,
  language: AssistantLanguage
): AiHistoryMessage[] {
  const safeHistory: AiHistoryMessage[] = [];
  let safeUserTurn = false;
  for (const message of history) {
    if (message.role === "user") {
      const assessment = assessClientAssistantInput(message.content);
      const localReply = answerAssistantQuestion(message.content, { language });
      safeUserTurn =
        !assessment.blocked &&
        !assessment.crisis &&
        !assessment.redact &&
        !localReply.redactUserMessage &&
        localReply.kind !== "guardrail" &&
        message.content.trim().length > 0 &&
        message.content.length <= AI_LIMITS.maxQuestionChars;
      if (safeUserTurn)
        safeHistory.push({ role: "user", content: message.content });
    } else if (safeUserTurn && message.content.trim()) {
      const assessment = assessClientAssistantInput(message.content);
      if (!assessment.blocked && !assessment.crisis && !assessment.redact) {
        safeHistory.push({
          role: "assistant",
          content: message.content.slice(0, 1800),
        });
      } else {
        // Drop the paired question too, rather than forward an incomplete sensitive turn.
        safeHistory.pop();
      }
      safeUserTurn = false;
    }
  }
  const result = [
    ...safeHistory,
    { role: "user" as const, content: question },
  ].slice(-AI_LIMITS.maxMessages);
  while (
    result.length > 1 &&
    (result[0].role === "assistant" ||
      result.reduce((total, message) => total + message.content.length, 0) >
        AI_LIMITS.maxTranscriptChars)
  ) {
    result.shift();
  }
  return result;
}

/** Model text is rendered as text, never HTML or arbitrary Markdown hyperlinks. */
export function safeAssistantLinks(
  links: readonly AssistantLink[]
): AssistantLink[] {
  return links.filter(link => {
    const href = link.href;
    if (!href || /[\s\\\u0000-\u001f\u007f]/.test(href)) return false;
    if (/^\/(?!\/)/.test(href)) return true;
    if (/^(?:tel:|mailto:)/i.test(href)) return true;
    try {
      const url = new URL(href);
      return url.protocol === "https:" && !url.username && !url.password;
    } catch {
      return false;
    }
  });
}

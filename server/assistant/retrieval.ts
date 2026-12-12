import { createHash } from "node:crypto";
import { pages, site } from "../../client/src/content/site";
import { AI_LIMITS, type AiChatInput } from "../../shared/assistant-ai";
import { normalizeSafetyText } from "./safety";

export type PublicSource = { id: string; href: string; label: string; text: string };
const allowedPaths = new Set(Object.keys(pages).filter(path => path !== "/404" && /^\/(?!\/)[a-z0-9/-]*$/.test(path) && !/medewerker|portal/i.test(path)));
export function allowedCurrentPath(path?: string): string | undefined {
  return path && allowedPaths.has(path) ? path : undefined;
}

const translations: Array<[RegExp, string]> = [
  [/\b(residential|living|housing|konaklama|yasamak)\b|سكن|السكن/g, " wonen woonlocaties "],
  [/\b(room|rooms|oda|odalar)\b|غرف/g, " kamer kamers "],
  [/\b(guidance|support|rehberlik|destek)\b|ارشاد|دعم/g, " begeleiding "],
  [/\b(night|overnight|gece)\b|ليل/g, " nacht slaapdienst "],
  [/\b(parent|parents|ebeveyn)\b|الوالدين/g, " ouders "],
  [/\b(apply|register|referral|basvuru|kayit)\b|تسجيل/g, " aanmelden verwijzing "],
  [/\b(ambulant|outpatient|ayaktan)\b|متنقل/g, " ambulante "],
  [/\b(complaint|complaints|sikayet)\b|شكوى/g, " klachten "],
];
const stop = new Set("de het een en van in op te voor met is zijn ik je jij u uw we wij er om aan bij dat die dit wat wie waar hoe kan kun kunt hebben wil ook niet geen als dan maar of naar over uit tot mijn jullie ons onze the a an and or of to for with are do does what where how my your you can ve bir bu ne mi".split(" "));
function tokens(raw: string): string[] {
  let text = normalizeSafetyText(raw);
  for (const [pattern, replacement] of translations) text = text.replace(pattern, replacement);
  return [...new Set(text.split(/[^\p{L}\p{N}]+/u).filter(token => token.length >= 2 && !stop.has(token)))];
}

function splitText(text: string): string[] {
  const chunks: string[] = [];
  let rest = text.trim();
  while (rest) {
    let end = Math.min(rest.length, 1000);
    if (end < rest.length) {
      const boundary = rest.lastIndexOf(" ", end);
      if (boundary > 500) end = boundary;
    }
    chunks.push(rest.slice(0, end)); rest = rest.slice(end).trim();
  }
  return chunks;
}

// Corpus consists solely of the already exported public pages/site. External source links
// in those pages are never fetched or treated as another source corpus.
const corpus = [...allowedPaths].flatMap(href => {
  const page = pages[href];
  const sections = [page.description, page.intro, page.bodyTitle, ...(page.paragraphs ?? []),
    ...(page.topics ?? []).map(topic => `${topic.title}: ${topic.text}`),
    ...(page.faq ?? []).map(faq => `${faq.question} ${faq.answer}`),
    ...(href === "/contact" ? [`${site.name}: ${site.phone}, ${site.email}. ${site.address}, ${site.postalCode} ${site.city}. Bezoek op afspraak.`] : [])];
  return sections.filter((section): section is string => Boolean(section)).flatMap(splitText).map((text, index) => ({
    id: `p${createHash("sha256").update(href).digest("hex").slice(0, 12)}_${index}`,
    href, label: page.heading, text,
    headingTokens: tokens(`${page.heading} ${page.eyebrow} ${(page.keywords ?? []).join(" ")}`),
    textTokens: tokens(text),
  }));
});

export function retrievePublicSources(input: Pick<AiChatInput, "messages" | "currentPath">): PublicSource[] {
  const questions = input.messages.filter(message => message.role === "user");
  const current = allowedCurrentPath(input.currentPath);
  const scored = corpus.map(source => {
    let score = 0;
    questions.forEach((question, index) => {
      const weight = index === questions.length - 1 ? 3 : 1;
      for (const token of tokens(question.content)) {
        const match = (candidate: string) => candidate === token || (candidate.length >= 5 && token.length >= 5 && (candidate.startsWith(token) || token.startsWith(candidate)));
        if (source.headingTokens.some(match)) score += 4 * weight;
        if (source.textTokens.some(match)) score += weight;
      }
    });
    if (score > 0 && source.href === current) score += 3;
    return { source, score };
  }).filter(item => item.score > 0).sort((a, b) => b.score - a.score || a.source.id.localeCompare(b.source.id));
  const result: PublicSource[] = [];
  let chars = 2;
  const counts = new Map<string, number>();
  for (const { source } of scored) {
    if ((counts.get(source.href) ?? 0) >= 4) continue;
    const clean = { id: source.id, href: source.href, label: source.label, text: source.text };
    const size = JSON.stringify(clean).length + 1;
    if (chars + size > AI_LIMITS.maxSourceChars) continue;
    result.push(clean); chars += size; counts.set(source.href, (counts.get(source.href) ?? 0) + 1);
    if (result.length >= 12) break;
  }
  return result;
}

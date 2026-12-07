import { site } from "../../content/site";
import type { AssistantLanguage, AssistantLink } from "./assistantUiCopy";
import { knowledgeEntries } from "./knowledgeBase";
import { knowledgeGuardrails } from "./knowledgeGuardrails";
import type {
  GuardrailId,
  KnowledgeAudience,
  KnowledgeEntry,
  KnowledgeLink,
} from "./knowledgeTypes";

export type AudienceContext = Exclude<KnowledgeAudience, "alle"> | null;

export type AssistantResponseKind =
  | "greeting"
  | "guardrail"
  | "audience-guide"
  | "knowledge"
  | "fallback";

export interface AssistantReply {
  kind: AssistantResponseKind;
  language: AssistantLanguage;
  text: string;
  links: AssistantLink[];
  suggestions?: string[];
  matchedEntryId?: string;
  guardrailId?: GuardrailId;
  detectedAudience?: AudienceContext;
  /** True wanneer de invoer gevoelige persoonsgegevens leek te bevatten (niet opslaan in sessie). */
  redactUserMessage?: boolean;
  /** Label waarmee een gevoelig gebruikersbericht veilig wordt vervangen. */
  redactedPlaceholder?: string;
}

const REDACTED_LABELS: Record<AssistantLanguage, string> = {
  nl: "[Bericht verborgen om uw privacy te beschermen]",
  en: "[Message hidden to protect your privacy]",
  ar: "[تم إخفاء الرسالة لحماية خصوصيتك]",
  tr: "[Gizliliğinizi korumak için mesaj gizlendi]",
};

const STOPWORDS = new Set([
  // NL
  "de", "het", "een", "en", "van", "in", "op", "te", "voor", "met", "is", "zijn",
  "ik", "je", "jij", "u", "uw", "we", "wij", "ze", "zij", "er", "om", "aan", "bij",
  "dat", "die", "dit", "wat", "wie", "waar", "hoe", "kan", "kun", "kunt", "kunnen",
  "heb", "hebt", "heeft", "hebben", "wil", "wilt", "willen", "ook", "nog", "wel",
  "niet", "geen", "als", "dan", "maar", "of", "naar", "over", "uit", "tot", "mijn",
  "jullie", "ons", "onze", "meer", "graag", "even", "alstublieft", "aub", "doen",
  // EN
  "the", "a", "an", "and", "or", "of", "to", "in", "on", "for", "with", "is", "are",
  "do", "does", "can", "could", "would", "what", "where", "how", "who", "my", "your",
  "our", "about", "there", "this", "that", "have", "has", "you", "they", "me", "please",
  // TR
  "ve", "bir", "bu", "ne", "nasil", "icin", "ile", "mi", "mu", "mı", "mü", "var", "miyim",
]);

const GREETING_PATTERNS = [
  /^(hoi|hallo|hey|heey|goedemorgen|goedemiddag|goedenavond|dag|hi|hello|hey there|good morning|good afternoon|merhaba|selam|مرحبا|السلام عليكم|أهلا|اهلا)[\s!.,?]*$/i,
];

const OWN_PUBLIC_NUMBERS = new Set([
  site.kvk,
  site.agb,
  "31614262385",
  "0614262385",
  "14262385",
  "0885551000",
  "08000113",
  "08002000",
  "0228322205",
]);

export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ı/g, "i")
    .replace(/[^\p{L}\p{N}'-]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(normalized: string): string[] {
  return normalized
    .split(" ")
    .map(token => token.replace(/^['-]+|['-]+$/g, ""))
    .filter(token => token.length >= 2 && !STOPWORDS.has(token));
}

function localizeLinks(
  links: readonly KnowledgeLink[],
  lang: AssistantLanguage
): AssistantLink[] {
  return links.map(link => ({
    href: link.href,
    label: link.label[lang],
  }));
}

/**
 * Herkent of de bezoeker overduidelijk in een andere ondersteunde taal schrijft
 * (bijv. Arabisch schrift, of duidelijke Engelse/Turkse vraagzinnen).
 * Bij twijfel blijft de gekozen interface-taal leidend.
 */
export function detectQueryLanguage(
  rawQuery: string,
  currentLanguage: AssistantLanguage
): AssistantLanguage {
  if (/[\u0600-\u06FF]/.test(rawQuery)) {
    return "ar";
  }

  const trimmed = rawQuery.trim();
  const lower = trimmed.toLowerCase();

  // Duidelijk Turks (specifieke karakters of kernwoorden)
  if (
    /[ğşçİı]/.test(trimmed) ||
    /\b(merhaba|nasil|nasıl|basvuru|başvuru|rehberlik|konaklama|cocuk|çocuk|belediye|sikayet|şikayet|gizlilik|staj|ekip)\b/i.test(
      lower
    )
  ) {
    return "tr";
  }

  // Duidelijk Engels (alleen bij sterke Engelse vraagstructuren, zodat NL woorden als "team" of "studio" niet omslaan)
  if (
    /\b(what is|how do|how can|where is|where are|how many|do you have|can my child|turning 18|night shift|waiting list|complaints|privacy policy|living locations|residential care|ambulant guidance|about zorgkompas|contact details)\b/i.test(
      lower
    )
  ) {
    return "en";
  }

  return currentLanguage;
}

/**
 * Detecteert 9-cijferige BSN-patronen (zonder eigen KvK/AGB/telefoonnummers te blokkeren).
 */
function containsLikelyBsn(rawQuery: string): boolean {
  const matches = rawQuery.match(/\b\d{3}[\s.-]?\d{3}[\s.-]?\d{3}\b/g);
  if (!matches) return false;
  for (const match of matches) {
    const digits = match.replace(/\D/g, "");
    if (digits.length === 9 && !OWN_PUBLIC_NUMBERS.has(digits)) {
      return true;
    }
  }
  return false;
}

function detectAudienceFromQuery(normalized: string): AudienceContext {
  if (
    /\b(ouder|ouders|vader|moeder|pleegouder|voogd|verzorger|mijn kind|mijn zoon|mijn dochter|parent|my child|my son|my daughter|ولي أمر|ابني|ابنتي|ebeveyn|çocuğum|cocugum|oğlum|kızım)\b/.test(
      normalized
    )
  ) {
    return "ouders";
  }
  if (
    /\b(verwijzer|gemeente|jeugdconsulent|wijkteam|jeugdteam|gecertificeerde instelling|professional|consulent|municipality|referrer|بلدية|جهة إحالة|belediye|yönlendiren|yonlendiren)\b/.test(
      normalized
    )
  ) {
    return "verwijzers";
  }
  if (
    /\b(ik ben jongere|ik ben \d{2}|voor jongeren|zelf wonen|ik zoek een kamer|i am a young person|شاب|شابة|ben bir gencim|genç)\b/.test(
      normalized
    )
  ) {
    return "jongeren";
  }
  return null;
}

function getGuardrail(id: GuardrailId) {
  const found = knowledgeGuardrails.find(item => item.id === id);
  if (!found) {
    throw new Error(`Missing guardrail: ${id}`);
  }
  return found;
}

function checkGuardrails(
  rawQuery: string,
  normalized: string,
  lang: AssistantLanguage
): AssistantReply | null {
  // 1. Gevoelige gegevens (BSN / medisch dossier / medicatie) — hoogste prioriteit
  const sensitiveGuardrail = getGuardrail("sensitive-data");
  const hasSensitiveKeyword = sensitiveGuardrail.triggerKeywords.some(kw =>
    normalized.includes(normalizeText(kw))
  );
  // Uitzondering: algemene privacy- of veiligheidsvraag over "mag ik medische info sturen" of "veilig medicatiegebruik"
  const isGeneralPolicyQuestion =
    /\b(mag ik|privacy|privacyverklaring|kwaliteit|meldcode|veilig medicatie)\b/.test(
      normalized
    ) && !containsLikelyBsn(rawQuery);
  const isGeneralPrivacyQuestion =
    /\b(wie mag|kan ik|wat zijn|hoe werkt|wat betekent)\b/.test(normalized) &&
    /\b(dossier|privacy|toestemming|gegevens)\b/.test(normalized);

  if (
    containsLikelyBsn(rawQuery) ||
    (hasSensitiveKeyword && !isGeneralPolicyQuestion && !isGeneralPrivacyQuestion)
  ) {
    return {
      kind: "guardrail",
      guardrailId: "sensitive-data",
      language: lang,
      text: sensitiveGuardrail.response[lang],
      links: localizeLinks(sensitiveGuardrail.links, lang),
      redactUserMessage: true,
      redactedPlaceholder: REDACTED_LABELS[lang],
    };
  }

  // 2. Crisis / acute onveiligheid (behalve algemene vraag over de Meldcode)
  const crisisGuardrail = getGuardrail("crisis-safety");
  const isMeldcodeQuestion = /\bmeldcode\b/.test(normalized);
  if (
    !isMeldcodeQuestion &&
    crisisGuardrail.triggerKeywords.some(kw =>
      normalized.includes(normalizeText(kw))
    )
  ) {
    return {
      kind: "guardrail",
      guardrailId: "crisis-safety",
      language: lang,
      text: crisisGuardrail.response[lang],
      links: localizeLinks(crisisGuardrail.links, lang),
    };
  }

  // 3. Onbevestigde claims (orthopedagoog, psychiater, HKZ/ISO, keurmerk)
  const unverifiedGuardrail = getGuardrail("unverified-claims");
  const asksAboutSleepInComparison =
    /\bslaapdienst\b/.test(normalized) && /\bnacht\b/.test(normalized);
  if (
    !asksAboutSleepInComparison &&
    unverifiedGuardrail.triggerKeywords.some(kw =>
      normalized.includes(normalizeText(kw))
    )
  ) {
    return {
      kind: "guardrail",
      guardrailId: "unverified-claims",
      language: lang,
      text: unverifiedGuardrail.response[lang],
      links: localizeLinks(unverifiedGuardrail.links, lang),
    };
  }

  // 4. Medische diagnose, therapie of individueel zorgadvies
  // (behalve de algemene FAQ-vraag "is ambulante begeleiding hetzelfde als behandeling")
  const medicalGuardrail = getGuardrail("medical-diagnosis");
  const isAmbulantVsTreatmentFaq =
    /\bambulant/.test(normalized) && /\bbehandeling\b/.test(normalized);
  const isGeneralCareTermsQuestion =
    /\b(wat is|wat betekent|verschil tussen|wat houdt)\b/.test(normalized) &&
    /\b(begeleiding|behandeling|verblijf|jeugdhulp|jeugdzorg)\b/.test(normalized);
  if (
    !isAmbulantVsTreatmentFaq &&
    !isGeneralCareTermsQuestion &&
    medicalGuardrail.triggerKeywords.some(kw =>
      normalized.includes(normalizeText(kw))
    )
  ) {
    return {
      kind: "guardrail",
      guardrailId: "medical-diagnosis",
      language: lang,
      text: medicalGuardrail.response[lang],
      links: localizeLinks(medicalGuardrail.links, lang),
    };
  }

  // 5. Actuele beschikbaarheid, wachtlijst of plaatsingsgarantie
  const availabilityGuardrail = getGuardrail("availability-placement");
  if (
    availabilityGuardrail.triggerKeywords.some(kw =>
      normalized.includes(normalizeText(kw))
    )
  ) {
    return {
      kind: "guardrail",
      guardrailId: "availability-placement",
      language: lang,
      text: availabilityGuardrail.response[lang],
      links: localizeLinks(availabilityGuardrail.links, lang),
    };
  }

  // 6. Tarieven, prijzen of vergoedingstoezeggingen
  const tariffsGuardrail = getGuardrail("tariffs-funding");
  const isGeneralAccessQuestion =
    /\b(hoe werkt|wat is|wie regelt|waar begint)\b/.test(normalized) &&
    /\b(toegang|jeugdhulp|jeugdzorg|verwijzing|gemeente)\b/.test(normalized) &&
    !/\b(mijn|ons|onze|kosten|prijs|vergoeding|betaalt|contractering)\b/.test(normalized);
  if (
    !isGeneralAccessQuestion &&
    tariffsGuardrail.triggerKeywords.some(kw =>
      normalized.includes(normalizeText(kw))
    )
  ) {
    return {
      kind: "guardrail",
      guardrailId: "tariffs-funding",
      language: lang,
      text: tariffsGuardrail.response[lang],
      links: localizeLinks(tariffsGuardrail.links, lang),
    };
  }

  return null;
}

/**
 * Slimme wegwijzer (sectie 5C) voor duidelijke doelgroep-scenario's:
 * - Ouder zoekt een woonplek -> locaties + De Linde & De Eik + aanmeldprocedure
 * - Gemeente/verwijzer zoekt info -> zorgaanbod + factsheet + contact
 * - Jongere zoekt info -> laagdrempelige uitleg + wonen/begeleiding + 18 jaar en dan?
 */
function checkSmartAudienceGuide(
  normalized: string,
  lang: AssistantLanguage,
  detectedAudience: AudienceContext
): AssistantReply | null {
  const asksHousing =
    /\b(woonplek|wonen|locatie|locaties|kamer|studio|huisvesting|housing|living|سكن|konaklama)\b/.test(
      normalized
    );
  const asksGeneralInfo =
    /\b(informatie|info|uitleg|mogelijkheden|zoeken|zoek|overzicht|meer weten|information|looking for|معلومات|bilgi)\b/.test(
      normalized
    );

  // Scenario 1: Ouder zoekt een woonplek
  if (detectedAudience === "ouders" && asksHousing && !/\b(aanmeld|klacht|18|nacht|kosten)\b/.test(normalized)) {
    const replies: Record<AssistantLanguage, string> = {
      nl: "Fijn dat u meedenkt voor uw kind of naaste. Zorgkompas Groep heeft twee kleinschalige woonlocaties in Gelderland met 24-uursbegeleiding (overdag begeleiding, 's nachts een slaapdienst):\n\n• **De Linde (Babberich):** 6 kamers in totaal — 3 kamers op de begane grond en 3 studio's op de eerste verdieping, in een rustige, groene dorpsomgeving.\n• **De Eik (Arnhem):** 3 kamers in totaal, waaronder 1 zelfstandige studio met eigen badkamer en toilet, dichtbij het centrum van Arnhem.\n\nU kunt als ouder altijd eerst vrijblijvend contact opnemen om de situatie te verkennen. Bekijk hieronder beide locaties en de aanmeldprocedure.",
      en: "Thank you for exploring options for your child. Zorgkompas Groep has two small-scale residential locations in Gelderland with 24-hour guidance (daytime support and a sleep-in shift at night):\n\n• **De Linde (Babberich):** 6 rooms in total — 3 ground-floor rooms and 3 first-floor studios in a calm, green village setting.\n• **De Eik (Arnhem):** 3 rooms in total, including 1 independent studio with private bathroom and toilet, near Arnhem city center.\n\nAs a parent, you can always reach out for a non-binding first conversation. Explore both locations and our referral steps below.",
      ar: "يسعدنا مساعدتكم في البحث عن سكن مناسب لابنكم أو ابنتكم. لدى Zorgkompas Groep موقعان صغيران للسكن مع إرشاد 24 ساعة (دعم نهاراً ونوبة نوم slaapdienst ليلاً):\n\n• **De Linde (Babberich):** 6 غرف إجمالاً (3 غرف في الطابق الأرضي و3 استوديوهات في الطابق الأول).\n• **De Eik (Arnhem):** 3 غرف إجمالاً منها استوديو مستقل بحمام ومرحاض خاصين.\n\nيمكنكم دائماً التواصل أولاً للاستكشاف دون التزام. راجعوا الموقعين وخطوات التسجيل أدناه.",
      tr: "Çocuğunuz için bilgi aramanız çok değerli. Zorgkompas Groep'un Gelderland'da 24 saat rehberlikli (gündüz destek, gece slaapdienst) iki küçük ölçekli konaklama lokasyonu vardır:\n\n• **De Linde (Babberich):** Toplam 6 oda (zemin katta 3 oda ve birinci katta 3 stüdyo).\n• **De Eik (Arnhem):** Toplam 3 oda (1'i kendi banyo ve tuvaletine sahip bağımsız stüdyo).\n\nEbeveyn olarak her zaman bağlayıcı olmayan bir ilk görüşme için ulaşabilirsiniz. İki lokasyonu ve başvuru adımlarını aşağıda inceleyebilirsiniz.",
    };

    return {
      kind: "audience-guide",
      language: lang,
      detectedAudience: "ouders",
      text: replies[lang],
      links: [
        {
          href: "/locaties/de-linde",
          label:
            lang === "nl"
              ? "De Linde · Babberich"
              : "De Linde · Babberich",
        },
        {
          href: "/locaties/de-eik",
          label: "De Eik · Arnhem",
        },
        {
          href: "/aanmelden",
          label:
            lang === "nl"
              ? "Aanmeldprocedure"
              : lang === "en"
                ? "Referral steps"
                : lang === "ar"
                  ? "خطوات التسجيل"
                  : "Başvuru adımları",
        },
        {
          href: "/voor-ouders",
          label:
            lang === "nl"
              ? "Info voor ouders & naasten"
              : lang === "en"
                ? "Info for parents"
                : lang === "ar"
                  ? "معلومات للأهل"
                  : "Ebeveynler için",
        },
      ],
      suggestions:
        lang === "nl"
          ? [
              "Hoe kan ik mijn kind aanmelden?",
              "Is er 's nachts begeleiding aanwezig?",
              "Hoe blijf ik als ouder betrokken?",
            ]
          : undefined,
    };
  }

  // Scenario 2: Gemeente / verwijzer zoekt algemene informatie
  if (
    detectedAudience === "verwijzers" &&
    asksGeneralInfo &&
    !/\b(18|klacht|privacy|nacht|team|deskundigheid)\b/.test(normalized)
  ) {
    const replies: Record<AssistantLanguage, string> = {
      nl: "Welkom! Voor gemeenten, jeugdconsulenten, wijkteams en verwijzers biedt Zorgkompas Groep twee vormen van begeleiding voor jongeren van 12 tot 23 jaar:\n\n• **Wonen met 24-uursbegeleiding** op De Linde (Babberich, 6 kamers) of De Eik (Arnhem, 3 kamers incl. 1 zelfstandige studio), met een slaapdienst in de nacht.\n• **Ambulante begeleiding** thuis of in de eigen omgeving.\n\nHieronder vindt u direct ons zorgaanbod, de officiële **Aanmeldfactsheet (PDF)** en onze contactgegevens voor een eerste overleg (KvK 95320938 · AGB 98108646).",
      en: "Welcome! For municipalities, youth consultants and referrers, Zorgkompas Groep provides two guidance services for youth aged 12 to 23:\n\n• **24-hour residential guidance** at De Linde (Babberich, 6 rooms) or De Eik (Arnhem, 3 rooms incl. 1 independent studio), with a sleep-in shift (slaapdienst) at night.\n• **Ambulant guidance** at home or in the local environment.\n\nBelow you will find our care offer, the official **Aanmeldfactsheet (PDF)** and contact details for an initial consultation.",
      ar: "مرحباً بكم! للبلديات وجهات الإحالة، تقدم Zorgkompas Groep خدمتين للشباب من 12 إلى 23 عاماً: السكن مع إرشاد 24 ساعة (بنوبة نوم slaapdienst ليلاً) في De Linde وDe Eik، والإرشاد المتنقل في البيئة الخاصة.\n\nتجدون أدناه خدمات الرعاية ونشرة التسجيل الرسمية **Aanmeldfactsheet (PDF)** وبيانات التواصل للتشاور الأولي.",
      tr: "Hoş geldiniz! Belediyeler ve yönlendirenler için Zorgkompas Groep, 12–23 yaş arası gençlere De Linde ve De Eik lokasyonlarında 24 saat yatılı rehberlik (gece slaapdienst) ve ayaktan rehberlik sunar.\n\nAşağıda bakım hizmetlerimizi, resmi **Aanmeldfactsheet (PDF)** belgemizi ve ilk görüşme için iletişim bilgilerimizi bulabilirsiniz.",
    };

    return {
      kind: "audience-guide",
      language: lang,
      detectedAudience: "verwijzers",
      text: replies[lang],
      links: [
        {
          href: "/zorg-en-begeleiding",
          label:
            lang === "nl"
              ? "Bekijk ons zorgaanbod"
              : lang === "en"
                ? "View care services"
                : lang === "ar"
                  ? "عرض خدمات الرعاية"
                  : "Bakım hizmetleri",
        },
        {
          href: "/downloads/zorgkompas-aanmeldfactsheet.pdf",
          label:
            lang === "nl"
              ? "Download Aanmeldfactsheet (PDF)"
              : lang === "en"
                ? "Download Aanmeldfactsheet (PDF)"
                : lang === "ar"
                  ? "تحميل نشرة التسجيل (PDF)"
                  : "Başvuru bilgi föyü (PDF)",
        },
        {
          href: "/voor-verwijzers",
          label:
            lang === "nl"
              ? "Voor gemeenten & verwijzers"
              : lang === "en"
                ? "For referrers & municipalities"
                : lang === "ar"
                  ? "لجهات الإحالة والبلديات"
                  : "Yönlendirenler için",
        },
        {
          href: "/contact",
          label:
            lang === "nl"
              ? "Contact voor overleg"
              : lang === "en"
                ? "Contact for consultation"
                : lang === "ar"
                  ? "تواصل للتشاور"
                  : "Görüşme için iletişim",
        },
      ],
      suggestions:
        lang === "nl"
          ? [
              "Welke deskundigheid hebben jullie in huis?",
              "Is er 's nachts begeleiding aanwezig?",
              "Wat verandert er als een jongere 18 wordt?",
            ]
          : undefined,
    };
  }

  return null;
}

function getFollowUpSuggestions(
  entryId: string,
  lang: AssistantLanguage
): string[] {
  if (lang === "en") {
    const enMap: Record<string, string[]> = {
      "algemeen-wat-is-jeugdhulp": ["Who is responsible for youth care?", "What happens around age 18?"],
      "algemeen-toegang-en-verwijzing": ["What happens around age 18?", "What is the difference between guidance and treatment?"],
      "algemeen-18-jaar-overgang": ["Who can help make a transition plan?", "What is the Wmo?"],
      "algemeen-privacy-en-dossier": ["Who can access a record?", "What information should I not share online?"],
      "algemeen-crisis-en-veiligheid": ["What is Veilig Thuis?", "Is Zorgkompas an emergency service?"],
      "algemeen-begrippen-zorg": ["What does an indication mean?", "What is appropriate support?"],
      "algemeen-klachten-en-inspraak": ["What does Jeugdstem do?", "How can I make a complaint?"],
      "locaties-vergelijking": [
        "Does a young person get their own room?",
        "Is there guidance at night?",
      ],
      "begeleiding-24-uur": [
        "What does a day at Zorgkompas look like?",
        "Is there guidance at night?",
      ],
      "aanmeldprocedure": [
        "What happens when a young person turns 18?",
        "What is the difference between De Linde and De Eik?",
      ],
    };
    return (
      enMap[entryId] ?? [
        "What is the difference between De Linde and De Eik?",
        "How do I register or make an inquiry?",
      ]
    );
  }

  if (lang === "ar") {
    if (entryId.startsWith("algemeen-")) {
      return ["ما هي المساعدة المناسبة؟", "كيف أتواصل مع الجهة الرسمية؟"];
    }
    return [
      "ما الفرق بين De Linde وDe Eik؟",
      "هل يوجد إرشاد في الليل؟",
    ];
  }

  if (lang === "tr") {
    if (entryId.startsWith("algemeen-")) {
      return ["Uygun destek nedir?", "Yetkili kuruma nasıl ulaşabilirim?"];
    }
    return [
      "De Linde ve De Eik arasındaki fark nedir?",
      "Gece rehberlik var mı?",
    ];
  }

  const nlMap: Record<string, string[]> = {
    "algemeen-wat-is-jeugdhulp": ["Wie regelt jeugdhulp?", "Wat verandert er rond 18 jaar?"],
    "algemeen-toegang-en-verwijzing": ["Wat verandert er rond 18 jaar?", "Wat is het verschil tussen begeleiding en behandeling?"],
    "algemeen-18-jaar-overgang": ["Wie kan helpen met een overgangsplan?", "Wat is de Wmo?"],
    "algemeen-privacy-en-dossier": ["Wie mag een dossier inzien?", "Welke informatie kan ik beter niet online delen?"],
    "algemeen-crisis-en-veiligheid": ["Wat is Veilig Thuis?", "Is Zorgkompas een crisisdienst?"],
    "algemeen-begrippen-zorg": ["Wat betekent indicatie?", "Wat is passende hulp?"],
    "algemeen-klachten-en-inspraak": ["Wat doet Jeugdstem?", "Hoe dien ik een klacht in?"],
    "over-zorgkompas": [
      "Wat is het verschil tussen De Linde en De Eik?",
      "Hoe kan ik iemand aanmelden?",
    ],
    "zorgaanbod-overzicht": [
      "Is er 's nachts begeleiding aanwezig?",
      "Hoe werkt ambulante begeleiding?",
    ],
    "begeleiding-24-uur": [
      "Hoe ziet een dag bij Zorgkompas eruit?",
      "Heeft een jongere een eigen kamer?",
    ],
    "nacht-slaapdienst": [
      "Hoe ziet een dag bij Zorgkompas eruit?",
      "Welke deskundigheid hebben jullie in huis?",
    ],
    "ambulante-begeleiding": [
      "Hoe kan ik iemand aanmelden?",
      "Wat gebeurt er als een jongere 18 wordt?",
    ],
    "kamers-en-studios": [
      "Wat is het verschil tussen De Linde en De Eik?",
      "Hoe kan ik mijn kind aanmelden?",
    ],
    "locaties-vergelijking": [
      "Heeft een jongere een eigen kamer?",
      "Is er 's nachts begeleiding aanwezig?",
    ],
    "locatie-de-linde": [
      "Wat is het verschil tussen De Linde en De Eik?",
      "Hoe kan ik iemand aanmelden?",
    ],
    "locatie-de-eik": [
      "Wat is het verschil tussen De Linde en De Eik?",
      "Hoe kan ik iemand aanmelden?",
    ],
    "team-en-deskundigheid": [
      "Hoe werken jullie bij Zorgkompas?",
      "Hoe regelen jullie kwaliteit en veiligheid?",
    ],
    "onze-werkwijze": [
      "Wat betekent Gentle Teaching?",
      "Hoe ziet een dag bij Zorgkompas eruit?",
    ],
    "gentle-teaching": [
      "Wat houdt de presentiebenadering in?",
      "Hoe ziet een dag bij Zorgkompas eruit?",
    ],
    "presentiebenadering": [
      "Wat betekent Gentle Teaching?",
      "Hoe ziet een dag bij Zorgkompas eruit?",
    ],
    "een-dag-bij-zorgkompas": [
      "Heeft een jongere een eigen kamer?",
      "Kan ik in het weekend naar huis?",
    ],
    "voor-jongeren": [
      "Hoe ziet een dag bij Zorgkompas eruit?",
      "Wat gebeurt er als een jongere 18 wordt?",
    ],
    "voor-ouders": [
      "Wat is het verschil tussen De Linde en De Eik?",
      "Hoe kan ik mijn kind aanmelden?",
    ],
    "voor-verwijzers": [
      "Welke deskundigheid hebben jullie in huis?",
      "Is er 's nachts begeleiding aanwezig?",
    ],
    "aanmeldprocedure": [
      "Wat kan ik voorbereiden voor een kennismaking?",
      "Wat gebeurt er als een jongere 18 wordt?",
    ],
    "achttien-jaar-en-dan": [
      "Hoe kan ik iemand aanmelden?",
      "Hoe werkt ambulante begeleiding?",
    ],
  };

  return (
    nlMap[entryId] ?? [
      "Wat is het verschil tussen De Linde en De Eik?",
      "Hoe kan ik iemand aanmelden?",
    ]
  );
}

function scoreEntry(
  entry: KnowledgeEntry,
  normalizedQuery: string,
  queryTokens: string[],
  activeAudience: AudienceContext
): number {
  let score = 0;

  // 1. Directe trefwoord- en zinsdeel-matches (hoogste signaal)
  for (const kw of entry.keywords) {
    const normKw = normalizeText(kw);
    if (!normKw) continue;
    if (normalizedQuery === normKw) {
      score += 40;
    } else if (normKw.includes(" ") && normalizedQuery.includes(normKw)) {
      score += 22 + Math.min(normKw.length, 24) * 0.4;
    } else if (!normKw.includes(" ")) {
      const isArabicKw = /[\u0600-\u06FF]/.test(normKw);
      if (
        queryTokens.includes(normKw) ||
        (isArabicKw &&
          queryTokens.some(
            t => t === `ال${normKw}` || (normKw.length >= 3 && t.includes(normKw))
          ))
      ) {
        score += 12;
      } else if (
        normKw.length >= 5 &&
        queryTokens.some(
          t => t.length >= 5 && (t.startsWith(normKw) || normKw.startsWith(t))
        )
      ) {
        score += 7;
      }
    }
  }

  // 2. Voorbeeldvragen-overlap (natuurlijke vraagformuleringen)
  for (const sample of entry.sampleQuestions) {
    const sampleNorm = normalizeText(sample);
    if (sampleNorm === normalizedQuery) {
      score += 45;
    } else {
      const sampleTokens = tokenize(sampleNorm);
      if (sampleTokens.length > 0 && queryTokens.length > 0) {
        const overlap = queryTokens.filter(t =>
          sampleTokens.some(
            st => st === t || (t.length >= 5 && st.length >= 5 && (st.startsWith(t.slice(0, 5)) || t.startsWith(st.slice(0, 5))))
          )
        ).length;
        const ratio = overlap / Math.max(sampleTokens.length, queryTokens.length);
        if (overlap >= 2) {
          score += ratio * 24 + overlap * 3;
        }
      }
    }
  }

  // 3. Titel- en antwoord-tokens (ondersteunend signaal)
  const titleText = normalizeText(
    `${entry.title.nl} ${entry.title.en} ${entry.title.ar} ${entry.title.tr}`
  );
  const titleTokens = tokenize(titleText);
  for (const token of queryTokens) {
    if (titleTokens.includes(token)) {
      score += 5;
    } else if (
      token.length >= 5 &&
      titleTokens.some(tt => tt.length >= 5 && (tt.startsWith(token) || token.startsWith(tt)))
    ) {
      score += 3;
    }
  }

  // 4. Lichte doelgroep-boost wanneer de bezoeker eerder een rol aangaf
  if (activeAudience && entry.audiences.includes(activeAudience)) {
    score += 2.5;
  }

  // 5. Specifieke precisie-boosts voor veelvoorkomende kernvragen
  if (
    entry.id === "locaties-vergelijking" &&
    /\blinde\b/.test(normalizedQuery) &&
    /\beik\b/.test(normalizedQuery)
  ) {
    score += 35;
  }
  if (
    entry.id === "nacht-slaapdienst" &&
    (/\b(nacht|s nachts|'s nachts|slaapdienst|night|overnight|gece)\b/.test(
      normalizedQuery
    ) ||
      /(ليلا|ليل)/.test(normalizedQuery))
  ) {
    score += 24;
  }
  if (
    entry.id === "kamers-en-studios" &&
    /\b(eigen kamer|hoeveel jongeren|hoeveel kamers|own room|how many|غرفة خاصة|kendi odas)\b/.test(
      normalizedQuery
    )
  ) {
    score += 24;
  }
  if (
    entry.id === "achttien-jaar-en-dan" &&
    /\b(18|achttien|verlengde jeugdhulp|toekomstplan|turning 18)\b/.test(
      normalizedQuery
    )
  ) {
    score += 26;
  }
  if (
    entry.id === "algemeen-18-jaar-overgang" &&
    /\b(wet|wetten|wettelijk|jeugdwet|wmo|zvw|wlz|legal framework)\b/.test(
      normalizedQuery
    )
  ) {
    score += 32;
  }
  if (
    entry.id === "algemeen-klachten-en-inspraak" &&
    /\b(jeugdstem|igj|inspraak|vertrouwenspersoon|klachtenregeling)\b/.test(
      normalizedQuery
    )
  ) {
    score += 32;
  }
  if (
    entry.id === "een-dag-bij-zorgkompas" &&
    /\b(een dag|dagverloop|rooster|day at zorgkompas|daily routine|كيف يبدو اليوم|bir gun)\b/.test(
      normalizedQuery
    )
  ) {
    score += 24;
  }
  if (
    entry.id === "aanmeldprocedure" &&
    /\b(meld|aanmeld|inschrijf|apply|referral|register|başvuru|kayıt)\b/.test(
      normalizedQuery
    ) &&
    /\b(kind|iemand|mijn|referr|aan|someone|child|çocuk|başvur)\b/.test(
      normalizedQuery
    )
  ) {
    score += 28;
  }

  return score;
}

function buildFallbackReply(
  lang: AssistantLanguage,
  normalizedQuery: string
): AssistantReply {
  // Controleer of iemand vraagt naar een stad buiten Babberich/Arnhem
  const asksOtherCity =
    /\b(amsterdam|rotterdam|utrecht|den haag|eindhoven|groningen|maastricht|tilburg|breda|zwolle|enschede)\b/.test(
      normalizedQuery
    );

  const cityNote: Record<AssistantLanguage, string> = {
    nl: "Ik heb geen bevestigde informatie over een woonlocatie in die stad. De twee woonlocaties van Zorgkompas Groep liggen in **Babberich (De Linde)** en **Arnhem (De Eik)** in Gelderland. Voor ambulante begeleiding kunt u met ons bespreken of ondersteuning in uw woonplaats mogelijk is.\n\nWilt u overleggen met een medewerker? Neem gerust contact op via de mogelijkheden hieronder (ik kan geen vaste reactietijd garanderen).",
    en: "I do not have confirmed information about a residential location in that city. Zorgkompas Groep's two residential locations are in **Babberich (De Linde)** and **Arnhem (De Eik)** in Gelderland. For ambulant guidance, please discuss with our staff whether support in your area is possible.",
    ar: "لا تتوفر لدي معلومات مؤكدة عن موقع سكن في تلك المدينة. يقع موقعا السكن التابعان لـ Zorgkompas Groep في **Babberich (De Linde)** و**Arnhem (De Eik)** في خيلدرلاند. للإرشاد المتنقل يرجى التشاور مع موظفينا.",
    tr: "O şehirde bir konaklama lokasyonumuz olduğuna dair onaylı bilgim yok. Zorgkompas Groep'un iki konaklama lokasyonu Gelderland'da **Babberich (De Linde)** ve **Arnhem (De Eik)**'dedir. Ayaktan rehberlik için çalışanlarımızla görüşebilirsiniz.",
  };

  const genericFallback: Record<AssistantLanguage, string> = {
    nl: "Over deze vraag heb ik geen gecontroleerde informatie in mijn kennisbank — en ik wil niets verzinnen.\n\nEen medewerker van Zorgkompas Groep denkt graag met u mee. U kunt ons bereiken via de contactpagina, telefonisch via **+31 6 14262385** of per e-mail via **info@zorgkompasgroep.nl** (deel geen BSN, dossier of medische informatie; ik kan geen directe bereikbaarheid of vaste reactietijd garanderen).",
    en: "I do not have verified information on that specific question in my knowledge base, and I never want to guess.\n\nA Zorgkompas Groep staff member will gladly help you further. You can reach us via the contact page, by phone at **+31 6 14262385**, or by email at **info@zorgkompasgroep.nl** (please do not share a BSN, dossier or medical details; immediate availability or response times cannot be guaranteed).",
    ar: "لا تتوفر لدي معلومات مؤكدة حول هذا السؤال في قاعدة المعرفة، ولا أرغب في التخمين.\n\nيسعد أحد موظفي Zorgkompas Groep بمساعدتكم عبر صفحة التواصل أو الهاتف **+31 6 14262385** أو البريد **info@zorgkompasgroep.nl** (يرجى عدم إرسال رقم BSN أو ملفات طبية).",
    tr: "Bu özel soru hakkında bilgi tabanımda doğrulanmış bilgi bulunmuyor ve tahminde bulunmak istemiyorum.\n\nBir Zorgkompas Groep çalışanı size memnuniyetle yardımcı olacaktır. İletişim sayfamızdan, **+31 6 14262385** numaralı telefondan veya **info@zorgkompasgroep.nl** adresinden ulaşabilirsiniz (BSN, dosya veya tıbbi bilgi paylaşmayın).",
  };

  const links: AssistantLink[] = [
    {
      href: "/contact",
      label:
        lang === "nl"
          ? "Contact met een medewerker"
          : lang === "en"
            ? "Contact a staff member"
            : lang === "ar"
              ? "التواصل مع موظف"
              : "Bir çalışanla iletişime geç",
    },
    {
      href: site.tel,
      label:
        lang === "nl"
          ? `Bel ${site.phone}`
          : lang === "en"
            ? `Call ${site.phone}`
            : lang === "ar"
              ? `اتصل ${site.phone}`
              : `Ara ${site.phone}`,
    },
    {
      href: `mailto:${site.email}`,
      label:
        lang === "nl"
          ? "Mail ons"
          : lang === "en"
            ? "Email us"
            : lang === "ar"
              ? "أرسل بريداً إلكترونياً"
              : "E-posta gönder",
    },
  ];

  if (asksOtherCity) {
    links.unshift({
      href: "/locaties",
      label:
        lang === "nl"
          ? "Bekijk onze woonlocaties"
          : lang === "en"
            ? "View our locations"
            : lang === "ar"
              ? "عرض مواقع السكن"
              : "Lokasyonlarımızı inceleyin",
    });
  }

  return {
    kind: "fallback",
    language: lang,
    text: asksOtherCity ? cityNote[lang] : genericFallback[lang],
    links,
    suggestions:
      lang === "nl"
        ? [
            "Welke woonlocaties hebben jullie?",
            "Hoe kan ik iemand aanmelden?",
            "Welke deskundigheid hebben jullie in huis?",
          ]
        : undefined,
  };
}

function buildGreetingReply(lang: AssistantLanguage): AssistantReply {
  const greetings: Record<AssistantLanguage, string> = {
    nl: "Hallo! Fijn dat je er bent. Ik help je graag verder met gecontroleerde informatie over wonen met begeleiding, ambulante begeleiding, onze locaties De Linde en De Eik, ons team en aanmelden.\n\nStel gerust een vraag of kies een onderwerp hieronder.",
    en: "Hello! Welcome to Zorgkompas Groep. I am happy to help with verified information about residential guidance, ambulant guidance, our locations De Linde and De Eik, our team, and referrals.\n\nFeel free to ask a question or pick a topic below.",
    ar: "مرحباً بك في Zorgkompas Groep! يسعدني مساعدتك بمعلومات موثقة حول السكن مع الإرشاد، الإرشاد المتنقل، موقعي De Linde وDe Eik، فريقنا وخطوات التسجيل.",
    tr: "Merhaba! Zorgkompas Groep'a hoş geldiniz. Yatılı ve ayaktan rehberlik, De Linde ve De Eik lokasyonlarımız, ekibimiz ve başvuru süreci hakkında doğrulanmış bilgilerle yardımcı olmaktan mutluluk duyarım.",
  };

  return {
    kind: "greeting",
    language: lang,
    text: greetings[lang],
    links: [
      {
        href: "/zorg-en-begeleiding",
        label:
          lang === "nl"
            ? "Ons zorgaanbod"
            : lang === "en"
              ? "Our care services"
              : lang === "ar"
                ? "خدمات الرعاية"
                : "Bakım hizmetlerimiz",
      },
      {
        href: "/locaties",
        label:
          lang === "nl"
            ? "Woonlocaties"
            : lang === "en"
              ? "Locations"
              : lang === "ar"
                ? "مواقع السكن"
                : "Lokasyonlar",
      },
    ],
    suggestions:
      lang === "nl"
        ? [
            "Wat is het verschil tussen De Linde en De Eik?",
            "Hoe ziet een dag bij Zorgkompas eruit?",
            "Hoe kan ik iemand aanmelden?",
          ]
        : lang === "en"
          ? [
              "What is the difference between De Linde and De Eik?",
              "Is there guidance at night?",
            ]
          : undefined,
  };
}

/**
 * Hoofdfunctie van de 100% gratis lokale Zorgkompas vraag-en-antwoordmotor.
 * Draait volledig op het apparaat van de bezoeker (€ 0/maand, 0 externe API-calls).
 */
export function answerAssistantQuestion(
  rawQuery: string,
  options: {
    language: AssistantLanguage;
    audience?: AudienceContext;
  }
): AssistantReply {
  const effectiveLang = detectQueryLanguage(rawQuery, options.language);
  const normalized = normalizeText(rawQuery);

  if (!normalized) {
    return buildGreetingReply(effectiveLang);
  }

  // 1. Verplichte veiligheids- en privacyfilters altijd eerst
  const guardrailHit = checkGuardrails(rawQuery, normalized, effectiveLang);
  if (guardrailHit) {
    return guardrailHit;
  }

  // 2. Groet herkennen
  if (GREETING_PATTERNS.some(pattern => pattern.test(rawQuery.trim()))) {
    return buildGreetingReply(effectiveLang);
  }

  // 3. Doelgroep herkennen (uit bericht of eerdere keuze)
  const detectedAudience =
    detectAudienceFromQuery(normalized) ?? options.audience ?? null;

  // 4. Slimme wegwijzer voor specifieke doelgroepscenario's
  const audienceGuideHit = checkSmartAudienceGuide(
    normalized,
    effectiveLang,
    detectedAudience
  );
  if (audienceGuideHit) {
    return audienceGuideHit;
  }

  // 5. Kennisbank scoren
  const queryTokens = tokenize(normalized);
  let bestEntry: KnowledgeEntry | null = null;
  let bestScore = 0;

  for (const entry of knowledgeEntries) {
    const score = scoreEntry(entry, normalized, queryTokens, detectedAudience);
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  // Minimale betrouwbaarheidsdrempel zodat off-topic vragen nooit verzonnen antwoorden krijgen
  const CONFIDENCE_THRESHOLD = 11;
  if (!bestEntry || bestScore < CONFIDENCE_THRESHOLD) {
    return buildFallbackReply(effectiveLang, normalized);
  }

  const isGeneralKnowledge = bestEntry.id.startsWith("algemeen-");
  const generalLabel: Record<AssistantLanguage, string> = {
    nl: "**Algemene informatie (niet Zorgkompas-specifiek):**\n\n",
    en: "**General information (not specific to Zorgkompas):**\n\n",
    ar: "**معلومات عامة (وليست معلومات خاصة بـ Zorgkompas):**\n\n",
    tr: "**Genel bilgi (Zorgkompas'a özel değildir):**\n\n",
  };

  return {
    kind: "knowledge",
    language: effectiveLang,
    matchedEntryId: bestEntry.id,
    detectedAudience,
    text: isGeneralKnowledge
      ? `${generalLabel[effectiveLang]}${bestEntry.answer[effectiveLang]}`
      : bestEntry.answer[effectiveLang],
    links: localizeLinks(bestEntry.links, effectiveLang),
    suggestions: getFollowUpSuggestions(bestEntry.id, effectiveLang),
  };
}

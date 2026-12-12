export type AssistantInputAssessment = {
  blocked: boolean;
  crisis: boolean;
  redact: boolean;
  reason?: "crisis" | "personal" | "medical";
};

const PUBLIC_PHONE_NUMBERS = new Set([
  "31614262385", "0614262385", "0885551000", "08000113", "08002000", "112", "113",
]);

/** A precautionary filter, not a guarantee that all personal data is detected. */
export function assessAssistantInput(input: string): AssistantInputAssessment {
  const value = input.normalize("NFKC").replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, "");
  const lower = value.toLowerCase();
  const crisis = /\b(crisis|noodsituatie|acuut gevaar|zelfmoord|su[iï]cid\p{L}*|zelfbeschadiging|niet meer leven|huiselijk geweld|mishandeling|self[- ]harm|emergency|kill myself|end my life|hurt myself|intihar|acil durum)\b|انتحار|طوارئ|خطر فوري/iu.test(lower);
  const numbers = value.match(/(?:\+\d[\d\s().-]{7,}\d|\b\d[\d\s.-]{7,}\d\b)/g) ?? [];
  const hasPrivateNumber = numbers.some(number => {
    const digits = number.replace(/\D/g, "");
    return digits.length >= 9 && !PUBLIC_PHONE_NUMBERS.has(digits);
  });
  const emails = value.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/giu) ?? [];
  const personal = hasPrivateNumber ||
    emails.some(email => email.toLowerCase() !== "info@zorgkompasgroep.nl") ||
    /\b(bsn|burgerservicenummer|sofinummer|geboortedatum|paspoort|identiteitsbewijs|wachtwoord|password|api[_ -]?key|medisch dossier|cli[eë]ntdossier|medicatielijst|social security|medical record|t[iı]bbi dosya|kimlik numaras[iı])\b|الرقم الوطني|ملف طبي/iu.test(lower) ||
    /\b(ik heet|mijn naam is|mijn (kind|zoon|dochter) heet|my name is|benim ad[iı]m|mijn adres is|ik woon op|my address is)\s+\S+/iu.test(lower) ||
    /\b(postcode|mijn telefoonnummer|mijn e[- ]?mailadres)\s*(is|:)/iu.test(lower);
  const medical = /\b(adhd|autisme|ptss|psychose|borderline|depressie|depression|diagnose|medicatie|medicijnen|therapie|behandeladvies|medical advice|diagnosis|treatment advice|te[sş]his|ila[cç])\b|تشخيص|أدوية/iu.test(lower);
  if (crisis) return { blocked: true, crisis: true, redact: true, reason: "crisis" };
  if (personal) return { blocked: true, crisis: false, redact: true, reason: "personal" };
  if (medical) return { blocked: true, crisis: false, redact: true, reason: "medical" };
  return { blocked: false, crisis: false, redact: false };
}

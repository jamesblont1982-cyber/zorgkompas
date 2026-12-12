import type { AiChatReply } from "../../shared/assistant-ai";

type FallbackKind = "local" | "limited" | "unavailable";
const copy: Record<AiChatReply["language"], Record<FallbackKind, string>> = {
  nl: {
    local: "Voor deze vraag heb ik onvoldoende gecontroleerde website-informatie. Ik wil niets verzinnen. Neem voor uitleg contact op met Zorgkompas Groep of ga verder met de lokale wegwijzer.",
    limited: "De AI-limiet is bereikt of er lopen al te veel vragen. Er is geen nieuwe AI-aanroep gestart. Je kunt lokaal verder of contact opnemen met Zorgkompas Groep.",
    unavailable: "De AI-assistent is nu niet beschikbaar, het verzoek duurde te lang of het antwoord kon niet veilig worden gecontroleerd. Er is geen bruikbaar AI-antwoord. Je kunt lokaal verder of contact opnemen met Zorgkompas Groep.",
  },
  en: {
    local: "There is not enough verified website information to answer this question. I do not want to guess. Contact Zorgkompas Groep for clarification or continue with the local guide.",
    limited: "The AI limit has been reached or too many questions are already running. No new AI call was started. You can continue locally or contact Zorgkompas Groep.",
    unavailable: "The AI assistant is unavailable, the request timed out, or the answer could not be safely validated. There is no usable AI answer. Continue locally or contact Zorgkompas Groep.",
  },
  ar: {
    local: "لا توجد معلومات موثقة كافية على الموقع للإجابة عن هذا السؤال. لا أريد التخمين. تواصل مع Zorgkompas Groep للتوضيح أو تابع مع الدليل المحلي.",
    limited: "تم بلوغ حد استخدام الذكاء الاصطناعي أو هناك أسئلة كثيرة قيد المعالجة. لم يبدأ طلب جديد للذكاء الاصطناعي. يمكنك المتابعة محلياً أو التواصل مع Zorgkompas Groep.",
    unavailable: "مساعد الذكاء الاصطناعي غير متاح الآن أو انتهت مهلة الطلب أو تعذر التحقق من الإجابة بأمان. لا توجد إجابة صالحة من الذكاء الاصطناعي. تابع محلياً أو تواصل مع Zorgkompas Groep.",
  },
  tr: {
    local: "Bu soruyu yanıtlamak için web sitesinde yeterli doğrulanmış bilgi yok. Tahmin etmek istemiyorum. Açıklama için Zorgkompas Groep ile iletişime geçin veya yerel rehberle devam edin.",
    limited: "Yapay zekâ sınırına ulaşıldı veya çok fazla soru işleniyor. Yeni bir yapay zekâ çağrısı başlatılmadı. Yerel rehberle devam edebilir veya Zorgkompas Groep ile iletişime geçebilirsiniz.",
    unavailable: "Yapay zekâ asistanı şu anda kullanılamıyor, istek zaman aşımına uğradı veya yanıt güvenli biçimde doğrulanamadı. Kullanılabilir bir yapay zekâ yanıtı yok. Yerel olarak devam edin veya Zorgkompas Groep ile iletişime geçin.",
  },
};
const contact = { nl: "Contact met Zorgkompas Groep", en: "Contact Zorgkompas Groep", ar: "التواصل مع Zorgkompas Groep", tr: "Zorgkompas Groep ile iletişim" };
export function fallbackReply(kind: FallbackKind, language: AiChatReply["language"]): AiChatReply {
  return { kind, language, text: copy[language][kind], links: [{ href: "/contact", label: contact[language] }] };
}

export function usageExhaustedReply(language: AiChatReply["language"]): AiChatReply {
  const text = {
    nl: "Het beschikbare AI-verbruik voor deze website is uitgeput. Er is geen bruikbaar AI-antwoord en dit verzoek wordt niet automatisch herhaald. Je kunt lokaal verder of contact opnemen met Zorgkompas Groep.",
    en: "The available AI allowance for this website is exhausted. There is no usable AI answer and this request will not be retried automatically. Continue locally or contact Zorgkompas Groep.",
    ar: "تم استنفاد الرصيد المتاح للذكاء الاصطناعي لهذا الموقع. لا توجد إجابة صالحة ولن تتم إعادة الطلب تلقائياً. يمكنك المتابعة محلياً أو التواصل مع Zorgkompas Groep.",
    tr: "Bu web sitesi için kullanılabilir yapay zekâ kotası tükendi. Kullanılabilir bir yanıt yok ve istek otomatik olarak yinelenmeyecek. Yerel rehberle devam edin veya Zorgkompas Groep ile iletişime geçin.",
  };
  return { ...fallbackReply("unavailable", language), text: text[language] };
}

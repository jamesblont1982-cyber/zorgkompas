import type { AssistantLanguage } from "./assistantUiCopy";

interface AssistantAiCopy {
  launcher: string;
  localBadge: string;
  aiBadge: string;
  viewChoice: string;
  withdraw: string;
  choiceTitle: string;
  choiceIntro: string;
  processing: string;
  sensitive: string;
  storage: string;
  provider: string;
  limits: string;
  switching: string;
  useAi: string;
  stayLocal: string;
  aiIntro: string;
  loading: string;
  remaining: (count: number) => string;
  error: string;
  limited: string;
  retry: string;
  continueLocal: string;
  aiAnswer: string;
  localAnswer: string;
  hidden: string;
  privacyBlocked: string;
  crisis: string;
  questionTooLong: string;
  suggestions: string;
}

export const assistantAiCopy: Record<AssistantLanguage, AssistantAiCopy> = {
  nl: {
    launcher: "Stel een vraag",
    localBadge: "Lokale wegwijzer · Geen AI",
    aiBadge: "AI-wegwijzer · Algemene informatie",
    viewChoice: "AI-optie bekijken",
    withdraw: "AI uitzetten · Lokaal verder",
    choiceTitle: "Kies hoe u vragen wilt stellen",
    choiceIntro:
      "De lokale wegwijzer werkt zonder AI. U kunt ook vrijwillig AI gebruiken voor algemene vragen over de publieke website.",
    processing:
      "Met AI worden uw vraag en maximaal 8 recente berichten via de server van Zorgkompas naar Manus AI en de gebruikte modelaanbieder gestuurd.",
    sensitive:
      "Deel geen namen, BSN, dossiers, medische gegevens, contactgegevens of wachtwoorden. De controle op gevoelige invoer is niet volledig.",
    storage:
      "Onze app bewaart het AI-gesprek niet in een database, serverlog of browseropslag. De context staat alleen in het geheugen van deze chat.",
    provider:
      "Hosting- en AI-diensten verwerken de aanvraag en kunnen eigen technische logs of bewaartermijnen hanteren. Wij beloven geen nulbewaring bij deze diensten.",
    limits:
      "Maximaal 10 AI-verzoeken per gesprek. Ook gedeelde uur- en daglimieten gelden. Een mislukte AI-aanroep telt mee; er zijn geen automatische herhalingen.",
    switching:
      "Wisselen wist het gesprek en de invoer. U kunt AI altijd uitzetten; na herladen begint u weer lokaal.",
    useAi: "Gebruik AI",
    stayLocal: "Blijf lokaal",
    aiIntro:
      "AI helpt met algemene website-informatie, niet met diagnoses, persoonlijk zorgadvies of aanmeldingen. AI kan fouten maken. Controleer de bronlinks. Bij ontbrekende informatie kunt u een medewerker benaderen.",
    loading: "AI-verzoek wordt verwerkt…",
    remaining: count => `${count} van 10 AI-verzoeken over in dit gesprek`,
    error:
      "AI is nu niet beschikbaar. Uw vraag blijft zichtbaar. Hieronder staat een lokaal antwoord; probeer alleen opnieuw als u dat wilt of ga lokaal verder.",
    limited:
      "Een AI-limiet is bereikt. U kunt zonder AI lokaal verder. Er wordt niet automatisch opnieuw geprobeerd.",
    retry: "Probeer AI opnieuw",
    continueLocal: "Lokaal verder",
    aiAnswer: "AI-antwoord",
    localAnswer: "Lokaal antwoord",
    hidden: "[Bericht verborgen om uw privacy te beschermen]",
    privacyBlocked:
      "Dit bericht lijkt persoonlijke of gevoelige gegevens te bevatten en is niet naar AI verstuurd. Deel hier geen namen, BSN, dossiers, medische gegevens, contactgegevens of wachtwoorden. Stel een algemene vraag zonder zulke gegevens; bespreek persoonlijke zorgvragen via de passende veilige route met een medewerker.",
    crisis:
      "Deze assistent kan een crisis of acute onveiligheid niet beoordelen. Bij direct gevaar: bel 112. Bij gedachten aan zelfmoord kunt u in Nederland 113 of gratis 0800-0113 bellen, of terecht op 113.nl. Neem ook contact op met iemand die u vertrouwt of uw huisarts. Dit antwoord is lokaal; uw bericht is niet naar AI gestuurd.",
    questionTooLong:
      "Gebruik maximaal 400 tekens en laat persoonlijke of gevoelige gegevens weg. Er is niets naar AI gestuurd.",
    suggestions: "Vervolgvragen",
  },
  en: {
    launcher: "Ask a question",
    localBadge: "Local guide · No AI",
    aiBadge: "AI guide · General information",
    viewChoice: "View AI option",
    withdraw: "Turn off AI · Continue locally",
    choiceTitle: "Choose how to ask questions",
    choiceIntro:
      "The local guide works without AI. You can also voluntarily use AI for general questions about the public website.",
    processing:
      "With AI, your question and up to 8 recent messages are sent through Zorgkompas’s server to Manus AI and its model provider.",
    sensitive:
      "Do not share names, BSN numbers, records, medical details, contact details or passwords. Sensitive-input detection is not complete.",
    storage:
      "Our app does not save the AI conversation in a database, server log or browser storage. Context remains only in this chat’s memory.",
    provider:
      "Hosting and AI services process the request and may apply their own technical logging or retention policies. We do not promise zero retention by these services.",
    limits:
      "Up to 10 AI requests per conversation. Shared hourly and daily limits also apply. A failed AI call counts; there are no automatic retries.",
    switching:
      "Switching clears the conversation and draft. You can turn AI off at any time; reloading returns you to local mode.",
    useAi: "Use AI",
    stayLocal: "Stay local",
    aiIntro:
      "AI helps with general website information, not diagnoses, personal care advice or registrations. AI can make mistakes. Check the source links. Contact a staff member if information is missing.",
    loading: "AI request is being processed…",
    remaining: count =>
      `${count} of 10 AI requests remaining in this conversation`,
    error:
      "AI is unavailable right now. Your question remains visible. A local answer is shown below; retry only if you choose, or continue locally.",
    limited:
      "An AI limit has been reached. You can continue locally without AI. There is no automatic retry.",
    retry: "Retry AI request",
    continueLocal: "Continue locally",
    aiAnswer: "AI answer",
    localAnswer: "Local answer",
    hidden: "[Message hidden to protect your privacy]",
    privacyBlocked:
      "This message appears to contain personal or sensitive information and was not sent to AI. Do not share names, BSN numbers, records, medical details, contact details or passwords here. Ask a general question without these details; discuss personal care questions with staff through an appropriate secure channel.",
    crisis:
      "This assistant cannot assess a crisis or immediate danger. In immediate danger, call 112. For thoughts of suicide in the Netherlands, call 113 or free 0800-0113, or visit 113.nl. Also reach out to someone you trust or your GP. This is a local answer; your message was not sent to AI.",
    questionTooLong:
      "Use no more than 400 characters and omit personal or sensitive details. Nothing was sent to AI.",
    suggestions: "Follow-up questions",
  },
  ar: {
    launcher: "اطرح سؤالاً",
    localBadge: "مرشد محلي · بدون ذكاء اصطناعي",
    aiBadge: "مرشد بالذكاء الاصطناعي · معلومات عامة",
    viewChoice: "عرض خيار الذكاء الاصطناعي",
    withdraw: "إيقاف الذكاء الاصطناعي · متابعة محلياً",
    choiceTitle: "اختر طريقة طرح الأسئلة",
    choiceIntro:
      "يعمل المرشد المحلي دون ذكاء اصطناعي. ويمكنك اختيار الذكاء الاصطناعي طوعاً للأسئلة العامة عن الموقع العام.",
    processing:
      "عند استخدام الذكاء الاصطناعي، يُرسل سؤالك وما يصل إلى 8 رسائل حديثة عبر خادم Zorgkompas إلى Manus AI ومزوّد النموذج المستخدم.",
    sensitive:
      "لا تشارك أسماء أو أرقام BSN أو ملفات أو معلومات طبية أو بيانات اتصال أو كلمات مرور. اكتشاف المعلومات الحساسة ليس كاملاً.",
    storage:
      "لا يحفظ تطبيقنا محادثة الذكاء الاصطناعي في قاعدة بيانات أو سجل خادم أو تخزين المتصفح. يبقى السياق فقط في ذاكرة هذه المحادثة.",
    provider:
      "تعالج خدمات الاستضافة والذكاء الاصطناعي الطلب وقد تطبق سياساتها الخاصة للسجلات التقنية أو الاحتفاظ بالبيانات. لا نَعِد بعدم الاحتفاظ لدى هذه الخدمات.",
    limits:
      "حتى 10 طلبات ذكاء اصطناعي لكل محادثة. توجد أيضاً حدود مشتركة لكل ساعة ويوم. تُحتسب المحاولة الفاشلة ولا توجد إعادة تلقائية.",
    switching:
      "تبديل الوضع يمسح المحادثة والنص المدخل. يمكنك إيقاف الذكاء الاصطناعي في أي وقت؛ إعادة تحميل الصفحة تعيد الوضع المحلي.",
    useAi: "استخدام الذكاء الاصطناعي",
    stayLocal: "البقاء محلياً",
    aiIntro:
      "يساعد الذكاء الاصطناعي في معلومات الموقع العامة، وليس في التشخيص أو النصائح العلاجية الشخصية أو التسجيل. قد يخطئ الذكاء الاصطناعي. تحقق من روابط المصادر وتواصل مع موظف عند نقص المعلومات.",
    loading: "جارٍ معالجة طلب الذكاء الاصطناعي…",
    remaining: count =>
      `المتبقي ${count} من 10 طلبات ذكاء اصطناعي في هذه المحادثة`,
    error:
      "الذكاء الاصطناعي غير متاح حالياً. يبقى سؤالك ظاهراً ويظهر أدناه جواب محلي. أعد المحاولة فقط إذا رغبت، أو تابع محلياً.",
    limited:
      "تم بلوغ أحد حدود الذكاء الاصطناعي. يمكنك المتابعة محلياً بدونه. لن تُعاد المحاولة تلقائياً.",
    retry: "إعادة طلب الذكاء الاصطناعي",
    continueLocal: "المتابعة محلياً",
    aiAnswer: "جواب بالذكاء الاصطناعي",
    localAnswer: "جواب محلي",
    hidden: "[تم إخفاء الرسالة لحماية خصوصيتك]",
    privacyBlocked:
      "يبدو أن الرسالة تحتوي على بيانات شخصية أو حساسة ولم تُرسل إلى الذكاء الاصطناعي. لا تشارك أسماء أو أرقام BSN أو ملفات أو معلومات طبية أو بيانات اتصال أو كلمات مرور هنا. اطرح سؤالاً عاماً دون هذه البيانات، وناقش أسئلة الرعاية الشخصية مع موظف عبر قناة آمنة مناسبة.",
    crisis:
      "لا يستطيع هذا المساعد تقييم أزمة أو خطر فوري. عند الخطر المباشر اتصل بـ112. إذا كانت لديك أفكار انتحارية في هولندا اتصل بـ113 أو مجاناً بـ0800-0113 أو زر 113.nl. تواصل أيضاً مع شخص تثق به أو طبيبك العام. هذا جواب محلي؛ لم تُرسل رسالتك إلى الذكاء الاصطناعي.",
    questionTooLong:
      "استخدم 400 حرف كحد أقصى وتجنب المعلومات الشخصية والحساسة. لم يُرسل شيء إلى الذكاء الاصطناعي.",
    suggestions: "أسئلة متابعة",
  },
  tr: {
    launcher: "Soru sor",
    localBadge: "Yerel rehber · Yapay zekâ yok",
    aiBadge: "Yapay zekâ rehberi · Genel bilgi",
    viewChoice: "Yapay zekâ seçeneğini gör",
    withdraw: "Yapay zekâyı kapat · Yerel devam et",
    choiceTitle: "Soru sorma yöntemini seçin",
    choiceIntro:
      "Yerel rehber yapay zekâ olmadan çalışır. Kamuya açık web sitesiyle ilgili genel sorular için gönüllü olarak yapay zekâ kullanabilirsiniz.",
    processing:
      "Yapay zekâ ile sorunuz ve en fazla 8 son mesajınız Zorgkompas sunucusu üzerinden Manus AI ve kullanılan model sağlayıcısına gönderilir.",
    sensitive:
      "İsim, BSN, dosya, tıbbi bilgi, iletişim bilgisi veya parola paylaşmayın. Hassas bilgi tespiti her şeyi yakalayamaz.",
    storage:
      "Uygulamamız yapay zekâ sohbetini veritabanında, sunucu günlüğünde veya tarayıcı depolamasında saklamaz. Bağlam yalnızca bu sohbetin belleğinde kalır.",
    provider:
      "Barındırma ve yapay zekâ hizmetleri isteği işler ve kendi teknik günlük veya saklama politikalarını uygulayabilir. Bu hizmetlerde sıfır saklama sözü vermiyoruz.",
    limits:
      "Sohbet başına en fazla 10 yapay zekâ isteği. Ortak saatlik ve günlük sınırlar da geçerlidir. Başarısız çağrı da sayılır; otomatik tekrar yoktur.",
    switching:
      "Mod değiştirmek sohbeti ve taslağı siler. Yapay zekâyı istediğiniz zaman kapatabilirsiniz; sayfayı yenilemek yerel moda döndürür.",
    useAi: "Yapay zekâ kullan",
    stayLocal: "Yerel kal",
    aiIntro:
      "Yapay zekâ genel web sitesi bilgileri için yardımcıdır; tanı, kişisel bakım tavsiyesi veya kayıt için değildir. Yapay zekâ hata yapabilir. Kaynak bağlantılarını kontrol edin; eksik bilgi için bir çalışanla iletişime geçin.",
    loading: "Yapay zekâ isteği işleniyor…",
    remaining: count => `Bu sohbette 10 yapay zekâ isteğinden ${count} kaldı`,
    error:
      "Yapay zekâ şu anda kullanılamıyor. Sorunuz görünür kalır ve aşağıda yerel bir yanıt gösterilir. Yalnızca isterseniz tekrar deneyin veya yerel devam edin.",
    limited:
      "Bir yapay zekâ sınırına ulaşıldı. Yapay zekâ olmadan yerel devam edebilirsiniz. Otomatik tekrar yapılmaz.",
    retry: "Yapay zekâyı tekrar dene",
    continueLocal: "Yerel devam et",
    aiAnswer: "Yapay zekâ yanıtı",
    localAnswer: "Yerel yanıt",
    hidden: "[Gizliliğinizi korumak için mesaj gizlendi]",
    privacyBlocked:
      "Bu mesaj kişisel veya hassas bilgi içeriyor gibi görünüyor ve yapay zekâya gönderilmedi. Burada isim, BSN, dosya, tıbbi bilgi, iletişim bilgisi veya parola paylaşmayın. Bu bilgiler olmadan genel bir soru sorun; kişisel bakım sorularını uygun güvenli bir kanaldan bir çalışanla görüşün.",
    crisis:
      "Bu asistan kriz veya yakın tehlikeyi değerlendiremez. Acil tehlikede 112’yi arayın. Hollanda’da intihar düşünceleri için 113 veya ücretsiz 0800-0113’ü arayın ya da 113.nl’yi ziyaret edin. Güvendiğiniz birine veya aile hekiminize de ulaşın. Bu yerel bir yanıttır; mesajınız yapay zekâya gönderilmedi.",
    questionTooLong:
      "En fazla 400 karakter kullanın ve kişisel veya hassas bilgileri çıkarın. Yapay zekâya hiçbir şey gönderilmedi.",
    suggestions: "Takip soruları",
  },
};

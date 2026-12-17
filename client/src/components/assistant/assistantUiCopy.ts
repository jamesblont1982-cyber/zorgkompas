export type AssistantLanguage = "nl" | "en" | "ar" | "tr";

export type StarterChoiceId =
  | "jongere"
  | "ouder"
  | "verwijzer"
  | "locaties"
  | "aanmelden"
  | "anders";

export interface AssistantLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface StarterChoice {
  id: StarterChoiceId;
  label: string;
  previewReply: string;
  links: AssistantLink[];
}

export interface ChoiceGuideItem {
  id: "wonen24" | "ambulant" | "studios" | "aanmelden";
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
}

export interface AssistantUiBundle {
  code: AssistantLanguage;
  shortLabel: string;
  nativeLabel: string;
  dir: "ltr" | "rtl";
  launcherLabel: string;
  typingLabel: string;
  launcherAriaOpen: string;
  launcherAriaClose: string;
  headerTitle: string;
  headerBadge: string;
  tabChat: string;
  tabGuide: string;
  resetLabel: string;
  closeLabel: string;
  languageLabel: string;
  welcomeParagraphs: string[];
  choicesHeading: string;
  starterChoices: StarterChoice[];
  guideTitle: string;
  guideIntro: string;
  guideItems: ChoiceGuideItem[];
  guideDisclaimer: string;
  inputPlaceholder: string;
  inputLabel: string;
  sendLabel: string;
  privacyHint: string;
  privacyLinkLabel: string;
  handoverButton: string;
  phase1FreeTextReply: string;
  phase1FreeTextLinks: AssistantLink[];
}

export const ASSISTANT_LANGUAGES: readonly AssistantLanguage[] = [
  "nl",
  "en",
  "ar",
  "tr",
] as const;

export const assistantUiCopy: Record<AssistantLanguage, AssistantUiBundle> = {
  nl: {
    code: "nl",
    shortLabel: "NL",
    nativeLabel: "Nederlands",
    dir: "ltr",
    launcherLabel: "AI-assistent",
    typingLabel: "AI-assistent typt",
    launcherAriaOpen: "Stel een vraag aan de digitale assistent van Zorgkompas Groep",
    launcherAriaClose: "Sluiten — digitale assistent van Zorgkompas Groep",
    headerTitle: "Zorgkompas Assistent",
    headerBadge: "Digitale wegwijzer · Algemene informatie",
    tabChat: "Chat",
    tabGuide: "Keuzehulp",
    resetLabel: "Gesprek wissen",
    closeLabel: "Sluiten",
    languageLabel: "Kies taal",
    welcomeParagraphs: [
      "Welkom bij Zorgkompas Groep!",
      "Fijn dat je er bent. Ik ben de digitale assistent van Zorgkompas Groep. Ik help je graag met informatie over onze begeleiding, woonlocaties en aanmeldmogelijkheden.",
      "Waarmee kan ik je helpen?",
    ],
    choicesHeading: "Kies een onderwerp om te starten:",
    starterChoices: [
      {
        id: "jongere",
        label: "Ik ben jongere.",
        previewReply:
          "Fijn dat je er bent. Op de pagina Voor jongeren lees je in begrijpelijke taal hoe wonen, begeleiding en werken aan zelfstandigheid bij Zorgkompas Groep eruitzien. Ook vind je daar informatie over 18 jaar en dan?",
        links: [
          { label: "Voor jongeren", href: "/voor-jongeren" },
          { label: "Een dag bij Zorgkompas", href: "/een-dag-bij-zorgkompas" },
          { label: "18 jaar en dan?", href: "/18-jaar-en-dan" },
        ],
      },
      {
        id: "ouder",
        label: "Ik ben ouder of familielid.",
        previewReply:
          "Welkom. We werken nauw samen met ouders, verzorgers en naasten. Hieronder vindt u direct overzichtelijke informatie over onze begeleiding, de woonlocaties De Linde en De Eik en hoe aanmelden werkt.",
        links: [
          { label: "Voor ouders & naasten", href: "/voor-ouders" },
          { label: "Onze woonlocaties", href: "/locaties" },
          { label: "Aanmeldprocedure", href: "/aanmelden" },
        ],
      },
      {
        id: "verwijzer",
        label: "Ik ben verwijzer of gemeente.",
        previewReply:
          "Welkom. Voor verwijzers en gemeenten bieden we overzicht van ons zorgaanbod, de officiële aanmeldfactsheet en de directe route voor overleg of aanmelding.",
        links: [
          { label: "Verwijzers & gemeenten", href: "/voor-verwijzers" },
          { label: "Zorgaanbod & begeleiding", href: "/zorg-en-begeleiding" },
          { label: "Aanmeldfactsheet & downloads", href: "/informatie-documenten#zorgkompas-documenten" },
          { label: "Contact opnemen", href: "/contact" },
        ],
      },
      {
        id: "locaties",
        label: "Ik zoek informatie over onze woonlocaties.",
        previewReply:
          "Zorgkompas Groep heeft twee kleinschalige woonlocaties: De Linde in Babberich en De Eik in Arnhem. Bekijk hieronder de locaties en informatie over eigen kamers en studio's.",
        links: [
          { label: "Overzicht woonlocaties", href: "/locaties" },
          { label: "De Linde – Babberich", href: "/locaties/de-linde" },
          { label: "De Eik – Arnhem", href: "/locaties/de-eik" },
          { label: "Kamers en studio's", href: "/wonen-en-studios" },
        ],
      },
      {
        id: "aanmelden",
        label: "Ik wil iemand aanmelden.",
        previewReply:
          "Op de aanmeldpagina leggen we stap voor stap uit hoe aanmelden werkt — van eerste kennismaking tot het samen bekijken of de begeleiding past. Let op: via deze assistent kunnen geen plaatsingen of aanmeldingen worden vastgelegd.",
        links: [
          { label: "Bekijk de aanmeldroute", href: "/aanmelden" },
          { label: "Contact met een medewerker", href: "/contact" },
        ],
      },
      {
        id: "anders",
        label: "Ik heb een andere vraag.",
        previewReply:
          "Stel uw vraag gerust hieronder in het invoerveld, of gebruik de Keuzehulp bovenaan om snel de juiste pagina te vinden. Wilt u liever persoonlijk overleggen? Neem dan contact op met een medewerker.",
        links: [
          { label: "Veelgestelde vragen", href: "/zorg-en-begeleiding#faq-title" },
          { label: "Kennisplein", href: "/kennisplein" },
          { label: "Contact met een medewerker", href: "/contact" },
        ],
      },
    ],
    guideTitle: "Waar zoek je informatie over?",
    guideIntro:
      "Kies het onderwerp dat het best aansluit. Je gaat direct naar de bijbehorende informatiepagina.",
    guideItems: [
      {
        id: "wonen24",
        title: "Wonen met 24-uursbegeleiding",
        description:
          "Begeleiding bij wonen overdag en slaapdienst in de nacht, op een eigen plek.",
        href: "/24-uursbegeleiding",
        ctaLabel: "Naar 24-uursbegeleiding",
      },
      {
        id: "ambulant",
        title: "Ambulante begeleiding",
        description:
          "Persoonlijke ondersteuning thuis of in de eigen omgeving bij structuur en zelfstandigheid.",
        href: "/ambulante-begeleiding",
        ctaLabel: "Naar ambulante begeleiding",
      },
      {
        id: "studios",
        title: "Kamers en studio's",
        description:
          "Overzicht van eigen kamers, zelfstandige studio's en samen wonen bij De Linde en De Eik.",
        href: "/wonen-en-studios",
        ctaLabel: "Naar kamers en studio's",
      },
      {
        id: "aanmelden",
        title: "Informatie over aanmelden",
        description:
          "Uitleg over de aanmeldroute in stappen, voorwaarden en eerste kennismaking.",
        href: "/aanmelden",
        ctaLabel: "Naar aanmelden",
      },
    ],
    guideDisclaimer:
      "Deze keuzehulp is uitsluitend een informatiehulpmiddel. De assistent stelt geen diagnoses, bepaalt geen indicaties en doet geen toezeggingen over plaatsing of beschikbaarheid.",
    inputPlaceholder: "Stel een algemene vraag...",
    inputLabel: "Typ uw vraag aan de digitale assistent",
    sendLabel: "Verstuur bericht",
    privacyHint: "Deel geen BSN, medische gegevens of cliëntdossiers.",
    privacyLinkLabel: "Lees onze privacyinformatie",
    handoverButton: "Contact met een medewerker",
    phase1FreeTextReply:
      "Dank voor uw bericht. In deze ontwerpfase (Fase 1) is de chatinterface zichtbaar; in Fase 2 en 3 koppelen we de volledige gecontroleerde kennisbank en slimme zoekfunctie. Via onderstaande links kunt u direct verder of een medewerker benaderen.",
    phase1FreeTextLinks: [
      { label: "Contact met een medewerker", href: "/contact" },
      { label: "Ons zorgaanbod", href: "/zorg-en-begeleiding" },
      { label: "Onze woonlocaties", href: "/locaties" },
    ],
  },
  en: {
    code: "en",
    shortLabel: "EN",
    nativeLabel: "English",
    dir: "ltr",
    launcherLabel: "Ask a question",
    typingLabel: "AI assistant is typing",
    launcherAriaOpen: "Ask a question to the Zorgkompas Groep digital assistant",
    launcherAriaClose: "Close — Zorgkompas Groep digital assistant",
    headerTitle: "Zorgkompas Assistant",
    headerBadge: "Digital guide · General information",
    tabChat: "Chat",
    tabGuide: "Guide",
    resetLabel: "Clear conversation",
    closeLabel: "Close",
    languageLabel: "Choose language",
    welcomeParagraphs: [
      "Welcome to Zorgkompas Groep!",
      "Glad you are here. I am the digital assistant of Zorgkompas Groep. I am happy to help you with information about our support, residential locations, and referral options.",
      "How can I help you?",
    ],
    choicesHeading: "Choose a topic to get started:",
    starterChoices: [
      {
        id: "jongere",
        label: "I am a young person.",
        previewReply:
          "Welcome. On our young people page you can read in clear language how living, guidance, and building independence work at Zorgkompas Groep, including information about turning 18 (18 jaar en dan?).",
        links: [
          { label: "For young people (Voor jongeren)", href: "/voor-jongeren" },
          { label: "A day at Zorgkompas", href: "/een-dag-bij-zorgkompas" },
          { label: "Turning 18 (18 jaar en dan?)", href: "/18-jaar-en-dan" },
        ],
      },
      {
        id: "ouder",
        label: "I am a parent or family member.",
        previewReply:
          "Welcome. We work closely with parents, caregivers, and family members. Below you will find clear information about our guidance, our locations De Linde and De Eik, and how referrals work.",
        links: [
          { label: "For parents & family", href: "/voor-ouders" },
          { label: "Residential locations", href: "/locaties" },
          { label: "Referral process", href: "/aanmelden" },
        ],
      },
      {
        id: "verwijzer",
        label: "I am a referrer or municipality.",
        previewReply:
          "Welcome. For referrers and municipalities (gemeenten), we provide an overview of our care services, the official referral factsheet, and direct contact details.",
        links: [
          { label: "Referrers & municipalities", href: "/voor-verwijzers" },
          { label: "Care & support overview", href: "/zorg-en-begeleiding" },
          { label: "Factsheet & downloads", href: "/informatie-documenten#zorgkompas-documenten" },
          { label: "Contact a staff member", href: "/contact" },
        ],
      },
      {
        id: "locaties",
        label: "I am looking for information about residential locations.",
        previewReply:
          "Zorgkompas Groep has two small-scale residential locations: De Linde in Babberich and De Eik in Arnhem. Explore our locations and room/studio information below.",
        links: [
          { label: "Locations overview", href: "/locaties" },
          { label: "De Linde – Babberich", href: "/locaties/de-linde" },
          { label: "De Eik – Arnhem", href: "/locaties/de-eik" },
          { label: "Rooms & studios", href: "/wonen-en-studios" },
        ],
      },
      {
        id: "aanmelden",
        label: "I want to refer or register someone.",
        previewReply:
          "Our referral page explains the step-by-step admission route. Please note: this assistant cannot register placements or confirm availability.",
        links: [
          { label: "View referral steps", href: "/aanmelden" },
          { label: "Contact a staff member", href: "/contact" },
        ],
      },
      {
        id: "anders",
        label: "I have another question.",
        previewReply:
          "Feel free to type a general question below, or open the Guide tab above to find the right information page. For personal questions, please contact a staff member directly.",
        links: [
          { label: "Frequently asked questions", href: "/zorg-en-begeleiding#faq-title" },
          { label: "Knowledge hub", href: "/kennisplein" },
          { label: "Contact a staff member", href: "/contact" },
        ],
      },
    ],
    guideTitle: "What are you looking for information about?",
    guideIntro:
      "Select the topic that best fits your question to go directly to the relevant information page.",
    guideItems: [
      {
        id: "wonen24",
        title: "24-hour residential support (24-uursbegeleiding)",
        description:
          "Daytime support with an overnight sleeping shift (slaapdienst) in a small-scale home.",
        href: "/24-uursbegeleiding",
        ctaLabel: "Go to 24-hour support",
      },
      {
        id: "ambulant",
        title: "Outreach support (Ambulante begeleiding)",
        description:
          "Personal guidance at home or in your own surroundings for structure and independence.",
        href: "/ambulante-begeleiding",
        ctaLabel: "Go to outreach support",
      },
      {
        id: "studios",
        title: "Rooms and studios",
        description:
          "Overview of private rooms and independent studios at De Linde and De Eik.",
        href: "/wonen-en-studios",
        ctaLabel: "Go to rooms & studios",
      },
      {
        id: "aanmelden",
        title: "Referral information",
        description:
          "Step-by-step explanation of the referral route and first introduction.",
        href: "/aanmelden",
        ctaLabel: "Go to referral info",
      },
    ],
    guideDisclaimer:
      "This guide is for general information only. The assistant does not provide diagnoses, determine care indications, or make promises about placement or availability.",
    inputPlaceholder: "Ask a general question...",
    inputLabel: "Type your question for the digital assistant",
    sendLabel: "Send message",
    privacyHint: "Do not share BSN, medical records, or personal client files.",
    privacyLinkLabel: "Read our privacy information",
    handoverButton: "Contact a staff member",
    phase1FreeTextReply:
      "Thank you for your message. In Phase 1, the chat interface design is live; in Phases 2 and 3 we will connect the verified knowledge base and multilingual question engine. You can use the links below right away.",
    phase1FreeTextLinks: [
      { label: "Contact a staff member", href: "/contact" },
      { label: "Care & support", href: "/zorg-en-begeleiding" },
      { label: "Residential locations", href: "/locaties" },
    ],
  },
  ar: {
    code: "ar",
    shortLabel: "AR",
    nativeLabel: "العربية",
    dir: "rtl",
    launcherLabel: "اطرح سؤالاً",
    typingLabel: "المساعد يكتب الآن",
    launcherAriaOpen: "اطرح سؤالاً على المساعد الرقمي لمؤسسة Zorgkompas Groep",
    launcherAriaClose: "إغلاق — المساعد الرقمي لمؤسسة Zorgkompas Groep",
    headerTitle: "مساعد Zorgkompas",
    headerBadge: "مرشد رقمي · معلومات عامة",
    tabChat: "المحادثة",
    tabGuide: "دليل الاختيار",
    resetLabel: "مسح المحادثة",
    closeLabel: "إغلاق",
    languageLabel: "اختر اللغة",
    welcomeParagraphs: [
      "أهلاً بكم في Zorgkompas Groep!",
      "يسعدنا وجودك هنا. أنا المساعد الرقمي لمؤسسة Zorgkompas Groep، ويسعدني مساعدتك بمعلومات حول الإرشاد والدعم، ومواقع السكن، وإمكانيات التسجيل.",
      "بماذا يمكنني مساعدتك؟",
    ],
    choicesHeading: "اختر موضوعاً للبدء:",
    starterChoices: [
      {
        id: "jongere",
        label: "أنا شاب / شابة.",
        previewReply:
          "أهلاً بك. في صفحة الشباب يمكنك قراءة شرح واضح وبسيط عن السكن والإرشاد وبناء الاستقلالية في Zorgkompas Groep، وكذلك المعلومات الخاصة بسن 18 عاماً.",
        links: [
          { label: "للشباب (Voor jongeren)", href: "/voor-jongeren" },
          { label: "يوم في Zorgkompas", href: "/een-dag-bij-zorgkompas" },
          { label: "بعد سن 18 عاماً؟", href: "/18-jaar-en-dan" },
        ],
      },
      {
        id: "ouder",
        label: "أنا ولي أمر أو فرد من العائلة.",
        previewReply:
          "أهلاً بكم. نعمل بتعاون وثيق مع الأهل وأفراد العائلة. يمكنكم الاطلاع أدناه على معلومات واضحة حول الإرشاد، وموقعي السكن De Linde وDe Eik، وإجراءات التسجيل.",
        links: [
          { label: "للأهل والأقارب", href: "/voor-ouders" },
          { label: "مواقع السكن", href: "/locaties" },
          { label: "إجراءات التسجيل", href: "/aanmelden" },
        ],
      },
      {
        id: "verwijzer",
        label: "أنا جهة إحالة أو بلدية.",
        previewReply:
          "أهلاً بكم. نوفر للبلديات وجهات الإحالة نظرة شاملة على خدمات الرعاية، ونشرة المعلومات الرسمية (Aanmeldfactsheet)، وطرق التواصل المباشر.",
        links: [
          { label: "جهات الإحالة والبلديات", href: "/voor-verwijzers" },
          { label: "خدمات الرعاية والإرشاد", href: "/zorg-en-begeleiding" },
          { label: "النشرة الرسمية والتحميلات", href: "/informatie-documenten#zorgkompas-documenten" },
          { label: "التواصل مع موظف", href: "/contact" },
        ],
      },
      {
        id: "locaties",
        label: "أبحث عن معلومات حول مواقع السكن.",
        previewReply:
          "تضم Zorgkompas Groep موقعين سكنيين صغيرين: De Linde في Babberich وDe Eik في Arnhem. يمكنكم استعراض التفاصيل والغرف والاستوديوهات أدناه.",
        links: [
          { label: "نظرة عامة على المواقع", href: "/locaties" },
          { label: "De Linde – Babberich", href: "/locaties/de-linde" },
          { label: "De Eik – Arnhem", href: "/locaties/de-eik" },
          { label: "الغرف والاستوديوهات", href: "/wonen-en-studios" },
        ],
      },
      {
        id: "aanmelden",
        label: "أرغب في تسجيل شخص ما.",
        previewReply:
          "تشرح صفحة التسجيل خطوات التقديم والتعارف بشكل واضح. يُرجى ملاحظة أن هذا المساعد لا يُجري تسجيلاً رسمياً ولا يقدم وعوداً بتوفر أماكن.",
        links: [
          { label: "خطوات التسجيل", href: "/aanmelden" },
          { label: "التواصل مع موظف", href: "/contact" },
        ],
      },
      {
        id: "anders",
        label: "لدي سؤال آخر.",
        previewReply:
          "يمكنك كتابة سؤالك العام أدناه، أو استخدام «دليل الاختيار» بالأعلى للوصول السريع إلى الصفحة المناسبة، أو التواصل مباشرة مع أحد الموظفين.",
        links: [
          { label: "الأسئلة الشائعة", href: "/zorg-en-begeleiding#faq-title" },
          { label: "مركز المعرفة", href: "/kennisplein" },
          { label: "التواصل مع موظف", href: "/contact" },
        ],
      },
    ],
    guideTitle: "عن ماذا تبحث عن معلومات؟",
    guideIntro: "اختر الموضوع المناسب للانتقال مباشرة إلى صفحة المعلومات المختصة.",
    guideItems: [
      {
        id: "wonen24",
        title: "السكن مع إرشاد على مدار 24 ساعة (24-uursbegeleiding)",
        description:
          "إرشاد نهاري ومناوبة ليلية (slaapdienst) في بيئة سكنية صغيرة وآمنة.",
        href: "/24-uursbegeleiding",
        ctaLabel: "الانتقال إلى الإرشاد 24 ساعة",
      },
      {
        id: "ambulant",
        title: "الإرشاد المتنقل (Ambulante begeleiding)",
        description:
          "دعم شخصي في المنزل أو المحيط اليومي لتعزيز التنظيم والاستقلالية.",
        href: "/ambulante-begeleiding",
        ctaLabel: "الانتقال إلى الإرشاد المتنقل",
      },
      {
        id: "studios",
        title: "الغرف والاستوديوهات",
        description:
          "معلومات حول الغرف الخاصة والاستوديوهات المستقلة في De Linde وDe Eik.",
        href: "/wonen-en-studios",
        ctaLabel: "الانتقال إلى الغرف والاستوديوهات",
      },
      {
        id: "aanmelden",
        title: "معلومات حول التسجيل",
        description: "شرح خطوات مسار التسجيل والتعارف الأولي.",
        href: "/aanmelden",
        ctaLabel: "الانتقال إلى صفحة التسجيل",
      },
    ],
    guideDisclaimer:
      "هذا الدليل أداة للمعلومات العامة فقط. لا يقدم المساعد تشخيصات طبية، ولا يحدد استحقاقات الرعاية، ولا يعطي وعوداً بالتسكين أو توفر الأماكن.",
    inputPlaceholder: "اكتب سؤالاً عاماً...",
    inputLabel: "اكتب سؤالك للمساعد الرقمي",
    sendLabel: "إرسال",
    privacyHint: "لا تشارك رقم BSN أو الملفات الطبية أو البيانات الحساسة.",
    privacyLinkLabel: "اقرأ معلومات الخصوصية",
    handoverButton: "التواصل مع موظف",
    phase1FreeTextReply:
      "شكراً لرسالتك. في المرحلة الأولى نعرض تصميم واجهة المحادثة؛ وفي المرحلتين الثانية والثالثة سنربط قاعدة المعرفة الكاملة ومحرك البحث الذكي متعدد اللغات. يمكنك استخدام الروابط أدناه مباشرة.",
    phase1FreeTextLinks: [
      { label: "التواصل مع موظف", href: "/contact" },
      { label: "خدمات الرعاية والإرشاد", href: "/zorg-en-begeleiding" },
      { label: "مواقع السكن", href: "/locaties" },
    ],
  },
  tr: {
    code: "tr",
    shortLabel: "TR",
    nativeLabel: "Türkçe",
    dir: "ltr",
    launcherLabel: "Soru sor",
    typingLabel: "Yapay asistan yazıyor",
    launcherAriaOpen: "Zorgkompas Groep dijital asistanına soru sor",
    launcherAriaClose: "Kapat — Zorgkompas Groep dijital asistanı",
    headerTitle: "Zorgkompas Asistan",
    headerBadge: "Dijital rehber · Genel bilgi",
    tabChat: "Sohbet",
    tabGuide: "Seçim rehberi",
    resetLabel: "Sohbeti temizle",
    closeLabel: "Kapat",
    languageLabel: "Dil seçin",
    welcomeParagraphs: [
      "Zorgkompas Groep'a hoş geldiniz!",
      "Burada olmanıza sevindik. Ben Zorgkompas Groep'un dijital asistanıyım. Rehberlik hizmetlerimiz, yaşam lokasyonlarımız ve başvuru olanakları hakkında size memnuniyetle bilgi veririm.",
      "Size nasıl yardımcı olabilirim?",
    ],
    choicesHeading: "Başlamak için bir konu seçin:",
    starterChoices: [
      {
        id: "jongere",
        label: "Ben bir gencim.",
        previewReply:
          "Hoş geldin. Gençler sayfasında Zorgkompas Groep'ta yaşam, rehberlik ve bağımsızlığa giden adımlar hakkında sade bilgiler bulabilirsin; 18 yaş sonrası (18 jaar en dan?) bilgileri de yer alır.",
        links: [
          { label: "Gençler için (Voor jongeren)", href: "/voor-jongeren" },
          { label: "Zorgkompas'ta bir gün", href: "/een-dag-bij-zorgkompas" },
          { label: "18 yaş ve sonrası?", href: "/18-jaar-en-dan" },
        ],
      },
      {
        id: "ouder",
        label: "Ben veli veya aile üyesiyim.",
        previewReply:
          "Hoş geldiniz. Ebeveynler, bakıcılar ve yakınlarla yakın iş birliği içinde çalışıyoruz. Aşağıda rehberlik, De Linde ve De Eik lokasyonları ve başvuru süreci hakkında özet bilgilere ulaşabilirsiniz.",
        links: [
          { label: "Ebeveynler & yakınlar için", href: "/voor-ouders" },
          { label: "Yaşam lokasyonlarımız", href: "/locaties" },
          { label: "Başvuru süreci", href: "/aanmelden" },
        ],
      },
      {
        id: "verwijzer",
        label: "Ben yönlendirici veya belediyeyim.",
        previewReply:
          "Hoş geldiniz. Belediyeler ve yönlendiriciler için bakım hizmetlerimizin özeti, resmi başvuru bilgi formu (Aanmeldfactsheet) ve doğrudan iletişim bilgileri aşağıdadır.",
        links: [
          { label: "Yönlendiriciler & belediyeler", href: "/voor-verwijzers" },
          { label: "Bakım & rehberlik", href: "/zorg-en-begeleiding" },
          { label: "Bilgi formu & dokümanlar", href: "/informatie-documenten#zorgkompas-documenten" },
          { label: "Bir çalışanla iletişime geç", href: "/contact" },
        ],
      },
      {
        id: "locaties",
        label: "Yaşam lokasyonları hakkında bilgi arıyorum.",
        previewReply:
          "Zorgkompas Groep'un iki küçük ölçekli yaşam lokasyonu vardır: Babberich'teki De Linde ve Arnhem'deki De Eik. Lokasyonları ve oda/stüdyo bilgilerini aşağıda inceleyebilirsiniz.",
        links: [
          { label: "Lokasyonlara genel bakış", href: "/locaties" },
          { label: "De Linde – Babberich", href: "/locaties/de-linde" },
          { label: "De Eik – Arnhem", href: "/locaties/de-eik" },
          { label: "Odalar ve stüdyolar", href: "/wonen-en-studios" },
        ],
      },
      {
        id: "aanmelden",
        label: "Birini başvurmak / kaydetmek istiyorum.",
        previewReply:
          "Başvuru sayfamızda ilk tanışmadan itibaren tüm adımları açıklıyoruz. Not: Bu asistan üzerinden kesin kayıt yapılamaz ve yer garantisi verilemez.",
        links: [
          { label: "Başvuru adımlarını incele", href: "/aanmelden" },
          { label: "Bir çalışanla iletişime geç", href: "/contact" },
        ],
      },
      {
        id: "anders",
        label: "Başka bir sorum var.",
        previewReply:
          "Genel sorunuzu aşağıya yazabilir, üstteki Seçim rehberi sekmesini kullanabilir veya doğrudan bir çalışanımızla iletişime geçebilirsiniz.",
        links: [
          { label: "Sık sorulan sorular", href: "/zorg-en-begeleiding#faq-title" },
          { label: "Bilgi merkezi", href: "/kennisplein" },
          { label: "Bir çalışanla iletişime geç", href: "/contact" },
        ],
      },
    ],
    guideTitle: "Hangi konuda bilgi arıyorsunuz?",
    guideIntro:
      "Size en uygun konuyu seçin; doğrudan ilgili bilgi sayfasına yönlendirileceksiniz.",
    guideItems: [
      {
        id: "wonen24",
        title: "24 saat rehberlikli yaşam (24-uursbegeleiding)",
        description:
          "Gündüz rehberlik ve gece uyku nöbeti (slaapdienst) ile güvenli bir yaşam alanı.",
        href: "/24-uursbegeleiding",
        ctaLabel: "24 saat rehberliğe git",
      },
      {
        id: "ambulant",
        title: "Gezici rehberlik (Ambulante begeleiding)",
        description:
          "Evde veya kendi çevrenizde düzen ve bağımsızlık için kişisel destek.",
        href: "/ambulante-begeleiding",
        ctaLabel: "Gezici rehberliğe git",
      },
      {
        id: "studios",
        title: "Odalar ve stüdyolar",
        description:
          "De Linde ve De Eik lokasyonlarındaki özel odalar ve bağımsız stüdyolar.",
        href: "/wonen-en-studios",
        ctaLabel: "Odalar ve stüdyolara git",
      },
      {
        id: "aanmelden",
        title: "Başvuru hakkında bilgi",
        description: "Adım adım başvuru süreci ve ilk tanışma hakkında bilgiler.",
        href: "/aanmelden",
        ctaLabel: "Başvuru sayfasına git",
      },
    ],
    guideDisclaimer:
      "Bu seçim rehberi yalnızca genel bilgilendirme amaçlıdır. Asistan tanı koymaz, bakım endikasyonu belirlemez ve yerleştirme veya boş yer taahhüdünde bulunmaz.",
    inputPlaceholder: "Genel bir soru yazın...",
    inputLabel: "Dijital asistana sorunuzu yazın",
    sendLabel: "Gönder",
    privacyHint: "BSN, tıbbi dosya veya hassas kişisel bilgiler paylaşmayın.",
    privacyLinkLabel: "Gizlilik bilgilerimizi okuyun",
    handoverButton: "Bir çalışanla iletişime geç",
    phase1FreeTextReply:
      "Mesajınız için teşekkürler. 1. Aşamada sohbet arayüzü tasarımı yayında; 2. ve 3. Aşamada doğrulanmış bilgi bankası ve çok dilli akıllı arama motorunu bağlayacağız. Aşağıdaki bağlantıları hemen kullanabilirsiniz.",
    phase1FreeTextLinks: [
      { label: "Bir çalışanla iletişime geç", href: "/contact" },
      { label: "Bakım & rehberlik", href: "/zorg-en-begeleiding" },
      { label: "Yaşam lokasyonları", href: "/locaties" },
    ],
  },
};

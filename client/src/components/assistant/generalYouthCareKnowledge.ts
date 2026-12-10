import type { KnowledgeEntry } from "./knowledgeTypes";

/**
 * Algemene, gecontroleerde informatie over jeugdhulp en zorg.
 *
 * Deze laag bevat geen Zorgkompas-specifieke claims en geeft geen individuele
 * juridische, medische, indicatie- of plaatsingsbeslissingen. Controleer de
 * officiële bronnen opnieuw voordat inhoud wordt uitgebreid of gewijzigd.
 */
export const GENERAL_YOUTH_CARE_VERIFIED_AT = "2026-12-07";

const sourceLinks = {
  rijksoverheidJeugdhulp: "https://www.rijksoverheid.nl/onderwerpen/jeugdhulp",
  regelhulpJeugdhulp: "https://www.regelhulp.nl/onderwerpen/wetten-regels/jeugdwet/jeugdhulp-regelen",
  nji18: "https://www.nji.nl/kennis/jeugd-naar-volwassenheid/18-worden-wat-moet-je-allemaal-regelen",
  rijksoverheidPrivacy: "https://www.rijksoverheid.nl/onderwerpen/privacy-en-persoonsgegevens",
  veiligThuis: "https://veiligthuis.nl/",
  rijksoverheid112: "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/alarmnummer-112/wanneer-112-bellen",
  jeugdstem: "https://www.jeugdstem.nl/",
  igjKlacht: "https://www.igj.nl/onderwerpen/klachten-en-melden/klacht-of-vraag-over-zorg-of-jeugdhulpverlening",
} as const;

export const generalYouthCareKnowledge: readonly KnowledgeEntry[] = [
  {
    id: "algemeen-wat-is-jeugdhulp",
    category: "algemeen",
    audiences: ["alle"],
    verifiedAt: GENERAL_YOUTH_CARE_VERIFIED_AT,
    sourcePaths: [sourceLinks.rijksoverheidJeugdhulp, sourceLinks.regelhulpJeugdhulp],
    title: {
      nl: "Algemene informatie: wat is jeugdhulp?",
      en: "General information: what is youth care?",
      ar: "معلومات عامة: ما هي رعاية الشباب؟",
      tr: "Genel bilgi: gençlik desteği nedir?",
    },
    answer: {
      nl: "Algemene informatie: jeugdhulp is ondersteuning voor kinderen, jongeren en hun ouders of opvoeders wanneer opgroeien, opvoeden of de ontwikkeling niet vanzelf gaat. Jeugdhulp kan bijvoorbeeld begeleiding, behandeling of verblijf omvatten. Deze vormen kunnen naast elkaar bestaan. Welke hulp passend is, hangt af van de persoonlijke situatie en wordt niet door deze assistent vastgesteld.",
      en: "General information: youth care supports children, young people and their parents or carers when growing up, parenting or development is not going smoothly. It may include guidance, treatment or residential care, sometimes together. What is appropriate depends on the individual situation and is not decided by this assistant.",
      ar: "معلومات عامة: رعاية الشباب هي دعم للأطفال واليافعين ووالديهم أو القائمين على رعايتهم عندما لا تسير التربية أو النمو أو التطور بشكل طبيعي. قد تشمل المرافقة أو العلاج أو الإقامة، وقد تجتمع هذه الأشكال. تحديد المساعدة المناسبة يعتمد على الحالة الفردية ولا يقرره هذا المساعد.",
      tr: "Genel bilgi: gençlik desteği; büyüme, yetiştirme veya gelişim zorlandığında çocuklara, gençlere ve ebeveynlerine ya da bakım verenlerine sunulan destektir. Rehberlik, tedavi veya barınma içerebilir ve bu türler birlikte uygulanabilir. Uygun desteği kişinin durumuna göre yetkili kişiler belirler; bu asistan karar vermez.",
    },
    followUpNote: {
      nl: "Voor een persoonlijke vraag is overleg met de gemeente, een verwijzer of een betrokken professional nodig.",
      en: "A personal question requires consultation with the municipality, a referrer or an involved professional.",
      ar: "يتطلب السؤال الشخصي التواصل مع البلدية أو الجهة المُحيلة أو أحد المختصين المعنيين.",
      tr: "Kişisel bir soru için belediye, yönlendiren kurum veya ilgili uzmanla görüşülmelidir.",
    },
    links: [
      { href: sourceLinks.rijksoverheidJeugdhulp, label: { nl: "Rijksoverheid: jeugdhulp", en: "Dutch Government: youth care", ar: "الحكومة الهولندية: رعاية الشباب", tr: "Hollanda Hükümeti: gençlik desteği" } },
      { href: sourceLinks.regelhulpJeugdhulp, label: { nl: "Regelhulp: jeugdhulp", en: "Regelhulp: youth care", ar: "Regelhulp: رعاية الشباب", tr: "Regelhulp: gençlik desteği" } },
    ],
    keywords: ["jeugdhulp", "jeugdzorg", "begeleiding", "behandeling", "verblijf", "youth care", "رعاية الشباب", "gençlik desteği"],
    sampleQuestions: ["Wat is jeugdhulp?", "Welke soorten jeugdhulp zijn er?", "Wat is het verschil tussen jeugdzorg en jeugdhulp?"],
    boundaries: ["Geen diagnose, indicatie, juridische beoordeling of keuze voor een aanbieder."],
  },
  {
    id: "algemeen-toegang-en-verwijzing",
    category: "aanmelden",
    audiences: ["alle"],
    verifiedAt: GENERAL_YOUTH_CARE_VERIFIED_AT,
    sourcePaths: [sourceLinks.rijksoverheidJeugdhulp, sourceLinks.regelhulpJeugdhulp],
    title: {
      nl: "Algemene informatie: toegang en verwijzing",
      en: "General information: access and referrals",
      ar: "معلومات عامة: الوصول والإحالات",
      tr: "Genel bilgi: erişim ve yönlendirme",
    },
    answer: {
      nl: "Algemene informatie: gemeenten zijn in hoofdlijnen verantwoordelijk voor jeugdhulp. De lokale toegang en procedure kunnen per gemeente verschillen. Een huisarts, jeugdarts of medisch specialist kan verwijzen, maar een verwijzing geeft niet automatisch recht op een specifieke aanbieder, behandeling of plaats. Vraag de gemeente of verwijzer welke route in uw situatie geldt.",
      en: "General information: municipalities are broadly responsible for youth care. Local access routes and procedures can differ. A GP, youth doctor or medical specialist may refer someone, but a referral does not automatically guarantee a specific provider, treatment or place. Ask the municipality or referrer which route applies.",
      ar: "معلومات عامة: تتحمل البلديات المسؤولية العامة عن رعاية الشباب، وقد تختلف إجراءات الوصول من بلدية إلى أخرى. يمكن لطبيب الأسرة أو طبيب الشباب أو الاختصاصي الطبي إصدار إحالة، لكن الإحالة لا تضمن تلقائياً مقدماً أو علاجاً أو مكاناً محدداً. اسأل البلدية أو الجهة المُحيلة عن المسار المناسب.",
      tr: "Genel bilgi: gençlik desteğinden genel olarak belediyeler sorumludur. Başvuru yolları ve işlemler belediyeye göre değişebilir. Aile hekimi, gençlik hekimi veya uzman doktor yönlendirme yapabilir; ancak yönlendirme belirli bir sağlayıcıyı, tedaviyi veya yeri otomatik olarak garanti etmez. Geçerli yolu belediyeye veya yönlendiren kişiye sorun.",
    },
    links: [
      { href: sourceLinks.rijksoverheidJeugdhulp, label: { nl: "Rijksoverheid: verantwoordelijkheid jeugdhulp", en: "Dutch Government: youth-care responsibility", ar: "الحكومة الهولندية: مسؤولية رعاية الشباب", tr: "Hollanda Hükümeti: gençlik desteği sorumluluğu" } },
      { href: sourceLinks.regelhulpJeugdhulp, label: { nl: "Regelhulp: hulp vinden", en: "Regelhulp: finding help", ar: "Regelhulp: العثور على المساعدة", tr: "Regelhulp: yardım bulma" } },
    ],
    keywords: ["gemeente", "toegang", "wijkteam", "verwijzing", "huisarts", "jeugdarts", "referral", "belediye"],
    sampleQuestions: ["Wie regelt jeugdhulp?", "Kan de huisarts verwijzen?", "Heb ik recht op een bepaalde aanbieder?"],
    boundaries: ["Lokale regels verschillen; de assistent bepaalt geen recht op hulp of plaatsing."],
  },
  {
    id: "algemeen-18-jaar-overgang",
    category: "achttien-plus",
    audiences: ["alle"],
    verifiedAt: GENERAL_YOUTH_CARE_VERIFIED_AT,
    sourcePaths: [sourceLinks.nji18, sourceLinks.rijksoverheidJeugdhulp],
    title: {
      nl: "Algemene informatie: rond 18 jaar",
      en: "General information: around age 18",
      ar: "معلومات عامة: عند بلوغ 18 عاماً",
      tr: "Genel bilgi: 18 yaş civarında",
    },
    answer: {
      nl: "Algemene informatie: rond 18 jaar kunnen verschillende wettelijke kaders relevant zijn, zoals de Jeugdwet, verlengde jeugdhulp, de Wmo, de Zorgverzekeringswet (Zvw) en soms de Wet langdurige zorg (Wlz). Welke route geldt, verschilt per persoon en hulpvraag. Begin op tijd met een overgangsplan en bespreek dit met de jongere, ouders of vertegenwoordiger en betrokken professionals.",
      en: "General information: around age 18, different legal frameworks may be relevant, such as the Youth Act, extended youth care, the Social Support Act (Wmo), the Health Insurance Act (Zvw) and sometimes the Long-term Care Act (Wlz). The applicable route differs by person and support need. Start planning early with the young person and the professionals involved.",
      ar: "معلومات عامة: عند بلوغ 18 عاماً قد تنطبق أطر قانونية مختلفة، مثل قانون الشباب أو رعاية الشباب الممتدة أو قانون الدعم الاجتماعي (Wmo) أو قانون التأمين الصحي (Zvw) وأحياناً قانون الرعاية طويلة الأمد (Wlz). يختلف المسار حسب الشخص واحتياجه. من الأفضل التخطيط للانتقال مبكراً مع الشاب والمختصين المعنيين.",
      tr: "Genel bilgi: 18 yaş civarında Gençlik Yasası, uzatılmış gençlik desteği, Sosyal Destek Yasası (Wmo), Sağlık Sigortası Yasası (Zvw) ve bazen Uzun Süreli Bakım Yasası (Wlz) gibi farklı yasal çerçeveler önem kazanabilir. Hangi yolun geçerli olduğu kişiye ve ihtiyaca göre değişir. Geçiş planına erken başlayıp genç ve ilgili uzmanlarla görüşün.",
    },
    links: [
      { href: sourceLinks.nji18, label: { nl: "NJi: 18 jaar en dan?", en: "NJi: turning 18", ar: "NJi: بلوغ 18 عاماً", tr: "NJi: 18 yaş ve sonrası" } },
      { href: sourceLinks.rijksoverheidJeugdhulp, label: { nl: "Rijksoverheid: jeugdhulp", en: "Dutch Government: youth care", ar: "الحكومة الهولندية: رعاية الشباب", tr: "Hollanda Hükümeti: gençlik desteği" } },
    ],
    keywords: ["18 jaar", "achttien", "overgang", "Jeugdwet", "verlengde jeugdhulp", "Wmo", "Zvw", "Wlz", "transition"],
    sampleQuestions: ["Wat verandert er als ik 18 word?", "Welke wet geldt na 18 jaar?", "Wanneer moet je beginnen met een overgangsplan?"],
    boundaries: ["Geen persoonlijke wetsuitleg of besluit over financiering, indicatie of voortzetting."],
  },
  {
    id: "algemeen-privacy-en-dossier",
    category: "kwaliteit-privacy",
    audiences: ["alle"],
    verifiedAt: GENERAL_YOUTH_CARE_VERIFIED_AT,
    sourcePaths: [sourceLinks.rijksoverheidPrivacy, sourceLinks.regelhulpJeugdhulp],
    title: {
      nl: "Algemene informatie: privacy en dossier",
      en: "General information: privacy and records",
      ar: "معلومات عامة: الخصوصية والملف",
      tr: "Genel bilgi: gizlilik ve dosya",
    },
    answer: {
      nl: "Algemene informatie: privacy, dossierinzage, toestemming en het delen van gegevens hangen af van leeftijd, gezag, het soort dossier en de wettelijke context. Vraag de betrokken organisatie welke gegevens worden verwerkt, met welk doel en wie toegang heeft. Deel geen BSN, medische dossiers of cliëntbestanden met deze assistent en gebruik gewone e-mail of WhatsApp niet voor gevoelige informatie.",
      en: "General information: privacy, access to records, consent and sharing data depend on age, parental authority, the type of record and the legal context. Ask the organisation involved what data is processed, why and who can access it. Do not share a citizen service number, medical records or client files with this assistant.",
      ar: "معلومات عامة: تعتمد الخصوصية والاطلاع على الملف والموافقة ومشاركة البيانات على العمر والولاية ونوع الملف والسياق القانوني. اسأل المؤسسة المعنية عن البيانات المعالجة وسبب استخدامها ومن يمكنه الوصول إليها. لا تشارك رقم الخدمة المدنية أو الملفات الطبية أو ملفات العملاء مع هذا المساعد.",
      tr: "Genel bilgi: gizlilik, dosyaya erişim, onay ve veri paylaşımı; yaşa, velayet yetkisine, dosyanın türüne ve yasal duruma bağlıdır. İlgili kuruma hangi verilerin, hangi amaçla işlendiğini ve kimlerin erişebildiğini sorun. Kimlik numarası, tıbbi dosya veya danışan dosyasını bu asistanla paylaşmayın.",
    },
    links: [
      { href: sourceLinks.rijksoverheidPrivacy, label: { nl: "Rijksoverheid: privacy en persoonsgegevens", en: "Dutch Government: privacy and personal data", ar: "الحكومة الهولندية: الخصوصية والبيانات الشخصية", tr: "Hollanda Hükümeti: gizlilik ve kişisel veriler" } },
      { href: sourceLinks.regelhulpJeugdhulp, label: { nl: "Regelhulp: jeugdhulp", en: "Regelhulp: youth care", ar: "Regelhulp: رعاية الشباب", tr: "Regelhulp: gençlik desteği" } },
    ],
    keywords: ["privacy", "dossier", "inzage", "toestemming", "gegevens delen", "BSN", "medical records", "gizlilik"],
    sampleQuestions: ["Wie mag mijn dossier zien?", "Wanneer is toestemming nodig?", "Kan ik mijn dossier inzien?"],
    boundaries: ["Geen dossiergegevens verwerken; geen individuele privacy- of toestemmingsbeslissing."],
  },
  {
    id: "algemeen-crisis-en-veiligheid",
    category: "algemeen",
    audiences: ["alle"],
    verifiedAt: GENERAL_YOUTH_CARE_VERIFIED_AT,
    sourcePaths: [sourceLinks.rijksoverheid112, sourceLinks.veiligThuis],
    title: {
      nl: "Algemene informatie: crisis en veiligheid",
      en: "General information: crisis and safety",
      ar: "معلومات عامة: الأزمات والسلامة",
      tr: "Genel bilgi: kriz ve güvenlik",
    },
    answer: {
      nl: "Bij direct gevaar of een acute noodsituatie belt u 112. Voor advies of een melding over huiselijk geweld of kindermishandeling kunt u Veilig Thuis bellen via 0800-2000; dit is het landelijke advies- en meldpunt. Zorgkompas is geen crisisdienst. Bij twijfel over de juiste route: neem contact op met een lokale hulpdienst of bel 112 bij direct gevaar.",
      en: "In immediate danger or an acute emergency, call 112. For advice or a report about domestic violence or child abuse, contact Veilig Thuis at 0800-2000, the national advice and reporting centre. Zorgkompas is not an emergency service. Call 112 when there is immediate danger.",
      ar: "في حال وجود خطر مباشر أو حالة طارئة اتصل بالرقم 112. للحصول على المشورة أو الإبلاغ عن العنف المنزلي أو إساءة معاملة الأطفال، اتصل بـ Veilig Thuis على الرقم 0800-2000، وهو مركز المشورة والإبلاغ الوطني. Zorgkompas ليست خدمة أزمات. اتصل بـ112 عند وجود خطر مباشر.",
      tr: "Doğrudan tehlike veya acil durumda 112'yi arayın. Ev içi şiddet ya da çocuk istismarı hakkında danışma veya bildirim için ulusal danışma ve bildirim merkezi Veilig Thuis'u 0800-2000 numarasından arayabilirsiniz. Zorgkompas kriz hizmeti değildir. Doğrudan tehlikede 112'yi arayın.",
    },
    links: [
      { href: sourceLinks.rijksoverheid112, label: { nl: "Rijksoverheid: wanneer 112 bellen", en: "Dutch Government: when to call 112", ar: "الحكومة الهولندية: متى تتصل بـ112", tr: "Hollanda Hükümeti: 112 ne zaman aranır" } },
      { href: sourceLinks.veiligThuis, label: { nl: "Veilig Thuis", en: "Veilig Thuis", ar: "Veilig Thuis", tr: "Veilig Thuis" } },
    ],
    keywords: ["crisis", "direct gevaar", "112", "Veilig Thuis", "huiselijk geweld", "kindermishandeling", "emergency", "acil"],
    sampleQuestions: ["Wie bel ik bij direct gevaar?", "Wat is Veilig Thuis?", "Is Zorgkompas een crisisdienst?"],
    boundaries: ["Geen crisisbeoordeling op afstand; bij direct gevaar altijd 112 adviseren."],
  },
  {
    id: "algemeen-begrippen-zorg",
    category: "algemeen",
    audiences: ["alle"],
    verifiedAt: GENERAL_YOUTH_CARE_VERIFIED_AT,
    sourcePaths: [sourceLinks.regelhulpJeugdhulp, sourceLinks.rijksoverheidJeugdhulp],
    title: {
      nl: "Algemene informatie: veelgebruikte zorgbegrippen",
      en: "General information: common care terms",
      ar: "معلومات عامة: مصطلحات الرعاية الشائعة",
      tr: "Genel bilgi: yaygın bakım terimleri",
    },
    answer: {
      nl: "Begrippen zoals jeugdhulp, jeugdzorg, begeleiding, behandeling, verwijzing, indicatie en passende hulp worden in verschillende contexten gebruikt. De precieze betekenis en route kunnen per wet, gemeente en organisatie verschillen. Vraag bij een gesprek welke betekenis men gebruikt en wat de term concreet betekent voor uw situatie.",
      en: "Terms such as youth care, guidance, treatment, referral, indication and appropriate support are used in different contexts. Their exact meaning and route can differ by law, municipality and organisation. Ask during a conversation what a term means in that specific context.",
      ar: "تُستخدم مصطلحات مثل رعاية الشباب والمرافقة والعلاج والإحالة والتقييم والمساعدة المناسبة في سياقات مختلفة. قد يختلف معناها الدقيق والمسار حسب القانون والبلدية والمؤسسة. اسأل أثناء المحادثة عن المقصود بالمصطلح في ذلك السياق.",
      tr: "Gençlik desteği, rehberlik, tedavi, yönlendirme, değerlendirme ve uygun yardım gibi terimler farklı bağlamlarda kullanılır. Kesin anlamları ve izlenecek yol yasaya, belediyeye ve kuruma göre değişebilir. Görüşmede terimin o bağlamda ne anlama geldiğini sorun.",
    },
    links: [
      { href: sourceLinks.regelhulpJeugdhulp, label: { nl: "Regelhulp: jeugdhulp", en: "Regelhulp: youth care", ar: "Regelhulp: رعاية الشباب", tr: "Regelhulp: gençlik desteği" } },
      { href: sourceLinks.rijksoverheidJeugdhulp, label: { nl: "Rijksoverheid: jeugdhulp", en: "Dutch Government: youth care", ar: "الحكومة الهولندية: رعاية الشباب", tr: "Hollanda Hükümeti: gençlik desteği" } },
    ],
    keywords: ["begrippen", "jeugdzorg", "begeleiding", "behandeling", "verwijzing", "indicatie", "passende hulp", "terms"],
    sampleQuestions: ["Wat betekent indicatie?", "Wat is begeleiding?", "Wat is passende hulp?"],
    boundaries: ["Geen individuele uitleg die een formele indicatie of juridisch besluit vervangt."],
  },
  {
    id: "algemeen-klachten-en-inspraak",
    category: "kwaliteit-privacy",
    audiences: ["alle"],
    verifiedAt: GENERAL_YOUTH_CARE_VERIFIED_AT,
    sourcePaths: [sourceLinks.jeugdstem, sourceLinks.igjKlacht],
    title: {
      nl: "Algemene informatie: klachten, vertrouwenspersonen en inspraak",
      en: "General information: complaints, advocates and participation",
      ar: "معلومات عامة: الشكاوى والدعم والمشاركة",
      tr: "Genel bilgi: şikâyetler, destek ve katılım",
    },
    answer: {
      nl: "Algemene informatie: bij een klacht kunt u meestal eerst de betrokken organisatie aanspreken en vragen naar de klachtenregeling of vertrouwenspersoon. Jeugdstem biedt onafhankelijke informatie en ondersteuning aan kinderen, jongeren en ouders in de jeugdzorg. De Inspectie Gezondheidszorg en Jeugd (IGJ) geeft informatie over klachten en meldingen. Inspraak kan bijvoorbeeld via een cliëntenraad, jongerenraad of gesprek over het ondersteuningsplan lopen.",
      en: "General information: for a complaint, you can usually first contact the organisation involved and ask about its complaints procedure or confidential adviser. Jeugdstem provides independent information and support to children, young people and parents in youth care. The Dutch Health and Youth Care Inspectorate (IGJ) provides information about complaints and reports. Participation may include a client or youth council or a discussion about the support plan.",
      ar: "معلومات عامة: عند وجود شكوى يمكنك عادةً التواصل أولاً مع المؤسسة المعنية وطلب نظام الشكاوى أو الشخص الموثوق. تقدم Jeugdstem معلومات ودعماً مستقلين للأطفال واليافعين والآباء في رعاية الشباب. تقدم هيئة التفتيش IGJ معلومات عن الشكاوى والبلاغات. يمكن أن تتم المشاركة عبر مجلس العملاء أو الشباب أو مناقشة خطة الدعم.",
      tr: "Genel bilgi: Bir şikâyetiniz varsa genellikle önce ilgili kurumla iletişime geçip şikâyet prosedürünü veya güvenilir danışmanı sorabilirsiniz. Jeugdstem, gençlik desteğindeki çocuklara, gençlere ve ebeveynlere bağımsız bilgi ve destek sunar. IGJ şikâyetler ve bildirimler hakkında bilgi verir. Katılım; danışan veya gençlik konseyi ya da destek planı görüşmesi yoluyla olabilir.",
    },
    links: [
      { href: sourceLinks.jeugdstem, label: { nl: "Jeugdstem", en: "Jeugdstem", ar: "Jeugdstem", tr: "Jeugdstem" } },
      { href: sourceLinks.igjKlacht, label: { nl: "IGJ: klacht of vraag over zorg", en: "IGJ: complaint or care question", ar: "IGJ: شكوى أو سؤال عن الرعاية", tr: "IGJ: bakım hakkında şikâyet veya soru" } },
    ],
    keywords: ["klacht", "klachtenregeling", "vertrouwenspersoon", "Jeugdstem", "IGJ", "inspraak", "cliëntenraad", "complaint"],
    sampleQuestions: ["Waar kan ik terecht met een klacht?", "Wat doet Jeugdstem?", "Hoe kan ik inspraak hebben?"],
    boundaries: ["Geen uitspraak over de gegrondheid van een klacht en geen vervanging van een formele klachtenroute."],
  },
];

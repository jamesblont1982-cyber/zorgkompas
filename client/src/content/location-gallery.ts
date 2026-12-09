import type { Woonlocatie } from "./locations";

type LocationId = Woonlocatie["id"];

export type LocationGalleryImage = {
  id: string;
  src: string;
  mobileSrc?: string;
  mobileWidth?: number;
  width: number;
  height: number;
  alt: string;
  caption: string;
  author: string;
  sourceHref: string;
  license: string;
  licenseHref: string;
};

// Tijdelijke, door de gebruiker toegestane opmaakvoorbeelden. Dit zijn geen
// locatiebeelden. Bij vervanging: bron, rechten, afmetingen, alt en bijschrift
// samen controleren en de voorbeeldstatus pas na locatieverificatie aanpassen.
const examplePhotos = {
  lightLounge: {
    id: "licht-zithoek",
    src: "/manus-storage/public/licht-zithoek_252a45d9.webp",
    width: 1600,
    height: 1067,
    subject: "Lichte zithoek met planten",
    author: "Kailun Zhang",
    sourceHref:
      "https://unsplash.com/photos/bright-cozy-room-with-plants-and-a-white-chair-gDvoRxIBG2k",
    license: "Unsplash License",
    licenseHref: "https://unsplash.com/license",
  },
  warmLounge: {
    id: "warme-zithoek",
    src: "/manus-storage/public/warme-zithoek_bb8526bb.webp",
    width: 1067,
    height: 1600,
    subject: "Warme zithoek",
    author: "Hannah Busing",
    sourceHref:
      "https://unsplash.com/photos/a-living-room-filled-with-furniture-and-a-window-CqXBbTk8VuI",
    license: "Unsplash License",
    licenseHref: "https://unsplash.com/license",
  },
  kitchen: {
    id: "lichte-keuken",
    src: "/manus-storage/public/lichte-keuken_e88fe6ce.webp",
    width: 1600,
    height: 1068,
    subject: "Lichte keuken",
    author: "Curtis Adams",
    sourceHref:
      "https://www.pexels.com/photo/a-dining-room-and-a-kitchen-12700444/",
    license: "Pexels License",
    licenseHref: "https://www.pexels.com/license/",
  },
  dining: {
    id: "eetruimte",
    src: "/manus-storage/public/eetruimte_fa100471.webp",
    width: 1600,
    height: 1280,
    subject: "Eetruimte met gedekte tafel",
    author: "Dwi Setyo",
    sourceHref:
      "https://www.pexels.com/photo/elegant-dining-table-setting-in-modern-kitchen-34961336/",
    license: "Pexels License",
    licenseHref: "https://www.pexels.com/license/",
  },
  bedroom: {
    id: "kamer-voorbeeld",
    src: "/manus-storage/public/kamer-voorbeeld_10e1ae00.webp",
    width: 1600,
    height: 1067,
    subject: "Kamer met bed, bureau en raam",
    author: "Lisa Anna",
    sourceHref:
      "https://unsplash.com/photos/a-bedroom-with-a-bed-desk-and-window-wSS1-njcPgY",
    license: "Unsplash License",
    licenseHref: "https://unsplash.com/license",
  },
} as const;

type PhotoKey = keyof typeof examplePhotos;

function exampleForLocation(
  key: PhotoKey,
  locationName: string
): LocationGalleryImage {
  const { subject, ...photo } = examplePhotos[key];
  return {
    ...photo,
    alt: `Voorbeeldfoto: ${subject.toLowerCase()}; geen echte locatiefoto van ${locationName}.`,
    caption: `${subject} · Voorbeeldfoto, geen foto van ${locationName}.`,
  };
}

const lindePhotos: LocationGalleryImage[] = [
  {
    id: "linde-buitenaanzicht",
    src: "/images/locations/de-linde/01-buitenaanzicht.webp",
    mobileSrc: "/images/locations/de-linde/01-buitenaanzicht-mobile.webp",
    mobileWidth: 768,
    width: 1672,
    height: 941,
    alt: "Buitenaanzicht van woonlocatie De Linde in Babberich in de avond",
    caption: "Buitenaanzicht van De Linde",
    author: "Aangeleverd door Zorgkompas Groep",
    sourceHref: "",
    license: "",
    licenseHref: "",
  },
  {
    id: "linde-woonkamer",
    src: "/images/locations/de-linde/02-woonkamer.webp",
    mobileSrc: "/images/locations/de-linde/02-woonkamer-mobile.webp",
    mobileWidth: 768,
    width: 1448,
    height: 1086,
    alt: "Gezamenlijke woonkamer van De Linde met zithoek en eettafel",
    caption: "Gezamenlijke woonkamer",
    author: "Aangeleverd door Zorgkompas Groep",
    sourceHref: "",
    license: "",
    licenseHref: "",
  },
  {
    id: "linde-keuken-eethoek",
    src: "/images/locations/de-linde/03-keuken-eethoek.webp",
    mobileSrc: "/images/locations/de-linde/03-keuken-eethoek-mobile.webp",
    mobileWidth: 768,
    width: 1448,
    height: 1086,
    alt: "Keuken en eethoek van De Linde",
    caption: "Keuken en eethoek",
    author: "Aangeleverd door Zorgkompas Groep",
    sourceHref: "",
    license: "",
    licenseHref: "",
  },
  {
    id: "linde-badkamer-wastafel-toilet",
    src: "/images/locations/de-linde/04-badkamer-wastafel-toilet.webp",
    mobileSrc: "/images/locations/de-linde/04-badkamer-wastafel-toilet-mobile.webp",
    mobileWidth: 576,
    width: 1086,
    height: 1448,
    alt: "Badkamer van De Linde met wastafel en toilet",
    caption: "Badkamer met wastafel en toilet",
    author: "Aangeleverd door Zorgkompas Groep",
    sourceHref: "",
    license: "",
    licenseHref: "",
  },
  {
    id: "linde-slaapkamer-1",
    src: "/images/locations/de-linde/05-slaapkamer-1.webp",
    mobileSrc: "/images/locations/de-linde/05-slaapkamer-1-mobile.webp",
    mobileWidth: 576,
    width: 1086,
    height: 1448,
    alt: "Slaapkamer 1 van de drie kamers beneden in De Linde met bed, bureau en kledingkast",
    caption: "Slaapkamer 1 van de 3 kamers beneden",
    author: "Aangeleverd door Zorgkompas Groep",
    sourceHref: "",
    license: "",
    licenseHref: "",
  },
  {
    id: "linde-zitruimte",
    src: "/images/locations/de-linde/06-zitruimte.webp",
    mobileSrc: "/images/locations/de-linde/06-zitruimte-mobile.webp",
    mobileWidth: 576,
    width: 1086,
    height: 1448,
    alt: "Zitruimte als onderdeel van een studio in De Linde met fauteuils en een kleine tafel",
    caption: "Zitruimte in een studio",
    author: "Aangeleverd door Zorgkompas Groep",
    sourceHref: "",
    license: "",
    licenseHref: "",
  },
  {
    id: "linde-badkamer-douche",
    src: "/images/locations/de-linde/08-badkamer-douche.webp",
    mobileSrc: "/images/locations/de-linde/08-badkamer-douche-mobile.webp",
    mobileWidth: 576,
    width: 1086,
    height: 1448,
    alt: "Badkamer voor een studio in De Linde met wastafel en glazen douche",
    caption: "Badkamer met douche voor een studio",
    author: "Aangeleverd door Zorgkompas Groep",
    sourceHref: "",
    license: "",
    licenseHref: "",
  },
  {
    id: "linde-slaapkamer-schuine-dak",
    src: "/images/locations/de-linde/09-slaapkamer-schuine-dak.webp",
    mobileSrc: "/images/locations/de-linde/09-slaapkamer-schuine-dak-mobile.webp",
    mobileWidth: 576,
    width: 1086,
    height: 1448,
    alt: "Een van de studio’s van De Linde met slaapkamer onder het schuine dak en dakraam",
    caption: "Een studio: slaapkamer onder het schuine dak",
    author: "Aangeleverd door Zorgkompas Groep",
    sourceHref: "",
    license: "",
    licenseHref: "",
  },
];

export const locationGalleries: Record<
  LocationId,
  {
    layout: "landscape" | "portrait";
    images: LocationGalleryImage[];
    title?: string;
    intro?: string;
  }
> = {
  "de-linde": {
    layout: "landscape",
    title: "Ontdek De Linde in Babberich",
    intro:
      "Neem een kijkje in onze woonlocatie De Linde. Een huiselijke woonomgeving waar jongeren begeleiding, structuur en persoonlijke aandacht krijgen en kunnen werken aan hun ontwikkeling.",
    images: lindePhotos,
  },
  "de-eik": {
    layout: "portrait",
    images: (["warmLounge", "bedroom", "kitchen", "dining"] as const).map(key =>
      exampleForLocation(key, "De Eik")
    ),
  },
};

export const locationGalleryNote = "";

export const locationGalleryExplanation = "";

export const locationPresentation = {
  overview: {
    heading: "Wonen in Babberich of Arnhem",
    comparisonHeading: "Vergelijk onze woonlocaties",
    intro:
      "De Linde in Babberich en De Eik in Arnhem bieden kleinschalig wonen met begeleiding voor jongeren van 12 tot 23 jaar. De kamerindeling verschilt. Welke plek past, hangt ook af van de hulpvraag en de ondersteuning die nodig is.",
    supportHeading: "Niet alleen een kamer, ook begeleiding",
    supportText:
      "Een mentor of persoonlijk begeleider is je aanspreekpunt, met betrokkenheid van SKJ-geregistreerde medewerkers en onze GZ-psycholoog met BIG-registratie waar passend. Samen werk je aan persoonlijke doelen in een individueel begeleidingsplan. We evalueren hoe het gaat en stemmen af met ouders, naasten en betrokken professionals, passend bij jouw situatie en toestemming.",
    visitHeading: "Vragen over een woonplek?",
    visitText:
      "Wilt u de locatie leren kennen of meer weten over privéruimte, voorzieningen en bezoek? Bespreek uw vragen met ons. Ook de mogelijkheid om een locatie te bezoeken is een onderwerp voor overleg. Het openbare bezoekadres is niet automatisch het adres van een woonlocatie.",
    meetingNote:
      "Bespreek een kennismaking via onze contactmogelijkheden. Een afspraak staat pas vast na persoonlijke bevestiging.",
  },
  guidance: {
    heading: "Begeleiding bij het wonen",
    intro:
      "Bij Zorgkompas gaat wonen samen met oefenen in het dagelijks leven. Wat al goed gaat en waar je steun bij nodig hebt, vormen het vertrekpunt. We begeleiden vanuit Gentle Teaching en presentie: aandacht voor de relatie, vertrouwen en jouw eigen keuzes.",
    topics: [
      {
        title: "Doelen die bij jou passen",
        text: "Bijvoorbeeld overzicht in je dag, school of werk, boodschappen plannen of omgaan met geld. Dit zijn mogelijke leerdoelen, geen vast programma voor iedere jongere.",
      },
      {
        title: "Een mentor en een eigen plan",
        text: "Je mentor of persoonlijk begeleider is je aanspreekpunt. Samen bespreken jullie je doelen in een individueel begeleidingsplan en evalueren jullie wat helpt en wat moet worden bijgesteld.",
      },
      {
        title: "Afstemmen met je netwerk",
        text: "Ouders, naasten en betrokken professionals kunnen een rol hebben. We stemmen de begeleiding met hen af, passend bij jouw situatie en toestemming.",
      },
    ],
    nightNote:
      "Bij onze 24-uursbegeleiding is er een slaapdienst. Welke begeleiding en dagelijkse afspraken bij jou en de woonplek passen, bespreken we samen.",
  },
  roomQuestions: {
    heading: "Je eigen ruimte en het dagelijks wonen",
    text: "Wat is voor jou belangrijk aan je privéruimte? Welke voorzieningen zijn er en hoe zit het met bezoek? Dat zijn goede vragen om met ons te bespreken. De bevestigde kamerindeling hierboven en de voorbeeldfoto’s hieronder vertellen niet hoe alle ruimtes zijn ingericht of welke afspraken voor jou gelden.",
  },
  enquiry: {
    heading: "Past deze woonplek bij de vraag?",
    text: "Bespreek de woonvraag en de benodigde begeleiding met ons. Vragen over privéruimte, voorzieningen, huisafspraken en een mogelijk bezoek kunt u daarbij meenemen.",
    contactNote:
      "Via de contactpagina kunt u een mailconcept openen dat u zelf verstuurt. Er wordt geen afspraak gereserveerd.",
  },
  relatedLinks: [
    { href: "/24-uursbegeleiding", label: "Lees over 24-uursbegeleiding" },
    { href: "/een-dag-bij-zorgkompas", label: "Een dag bij Zorgkompas" },
    { href: "/werkwijze", label: "Onze werkwijze en begeleidingsdoelen" },
    { href: "/ons-team", label: "Ons team en deskundigheid" },
    { href: "/voor-jongeren", label: "Informatie voor jongeren" },
    { href: "/voor-ouders", label: "Voor ouders en naasten" },
    { href: "/voor-verwijzers", label: "Voor verwijzers en gemeenten" },
  ],
} as const;

const guidanceSearchText = [
  locationPresentation.guidance.heading,
  locationPresentation.guidance.intro,
  ...locationPresentation.guidance.topics.flatMap(topic => [
    topic.title,
    topic.text,
  ]),
  locationPresentation.guidance.nightNote,
  locationPresentation.roomQuestions.heading,
  locationPresentation.roomQuestions.text,
  locationPresentation.enquiry.heading,
  locationPresentation.enquiry.text,
  locationPresentation.enquiry.contactNote,
  ...locationPresentation.relatedLinks.map(link => link.label),
  locationGalleryNote,
  locationGalleryExplanation,
].join(" ");

// Main kan deze routegebonden aanvulling aan de bestaande zoekindex toevoegen.
// Voorbeeldbeelden worden nooit zoekbewijs voor werkelijke voorzieningen.
export const extraLocationSearchText: Record<string, string> = {
  "/locaties": [
    ...Object.values(locationPresentation.overview),
    ...locationPresentation.relatedLinks.map(link => link.label),
    locationPresentation.enquiry.contactNote,
  ].join(" "),
  "/locaties/de-linde": guidanceSearchText,
  "/locaties/de-eik": guidanceSearchText,
};

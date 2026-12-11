export type HeroImage = {
  src: string;
  mobileSrc?: string;
  tabletSrc?: string;
  width: number;
  height: number;
  alt: string;
};

const lindeRoom: HeroImage = {
  src: "/images/locations/de-linde/06-zitruimte-20261211.webp",
  mobileSrc: "/images/locations/de-linde/06-zitruimte-20261211-mobile.webp",
  width: 1672, height: 941,
  alt: "Zitruimte van De Linde met bank, televisie en salontafel",
};
const bedroom: HeroImage = {
  src: "/images/locations/de-linde/04-slaapkamer-20261211.webp",
  mobileSrc: "/images/locations/de-linde/04-slaapkamer-20261211-mobile.webp",
  width: 1672, height: 941,
  alt: "Slaapkamer van De Linde met bed, kledingkast en planten",
};
const kitchen: HeroImage = {
  src: "/images/locations/de-linde/03-keuken-eethoek.webp",
  mobileSrc: "/images/locations/de-linde/03-keuken-eethoek-mobile.webp",
  width: 1448, height: 1086,
  alt: "Gemeenschappelijke keuken en eethoek van De Linde",
};
const lindeOutside: HeroImage = {
  src: "/images/locations/de-linde/01-buitenaanzicht.webp",
  mobileSrc: "/images/locations/de-linde/01-buitenaanzicht-mobile.webp",
  width: 1672, height: 941,
  alt: "Buitenaanzicht van woonlocatie De Linde in Babberich",
};
const conversation: HeroImage = {
  src: "/images/zorgkompas-home-hero-1600.webp",
  mobileSrc: "/images/zorgkompas-home-hero-768.webp",
  width: 1600, height: 800,
  alt: "Een jongere en begeleider in gesprek in een warme woonkamer",
};
const parents: HeroImage = {
  src: "/images/parents/ouders-naasten-20261211-desktop.webp",
  tabletSrc: "/images/parents/ouders-naasten-20261211-tablet.webp",
  mobileSrc: "/images/parents/ouders-naasten-20261211-mobile.webp",
  width: 1024, height: 576,
  alt: "Een jongere en twee vrouwen in gesprek in een warme, huiselijke woonkamer",
};
const arnhem: HeroImage = {
  src: "/omgeving/arnhem-jansplaats.webp",
  width: 1280, height: 720,
  alt: "Jansplaats in de Arnhemse binnenstad; een omgevingsbeeld, geen locatiefoto van De Eik",
};

/** Only route content varies; all layout settings belong to SubpageHero. */
export const heroImages: Record<string, HeroImage> = {
  "/zorg-en-begeleiding": kitchen,
  "/24-uursbegeleiding": kitchen,
  "/ambulante-begeleiding": conversation,
  "/wonen-en-studios": lindeRoom,
  "/over-ons": lindeOutside,
  // No approved walking-path image is present: retain the existing source.
  "/werkwijze": conversation,
  "/voor-jongeren": bedroom,
  "/voor-ouders": parents,
  "/voor-verwijzers": conversation,
  "/aanmelden": conversation,
  "/locaties": lindeOutside,
  "/locaties/de-linde": lindeOutside,
  // No genuine De Eik photographs are present in this project snapshot.
  "/locaties/de-eik": arnhem,
  "/werken-bij": conversation,
  "/contact": conversation,
  "/privacy": lindeRoom,
  "/klachten": conversation,
  "/toegankelijkheid": lindeRoom,
  "/kennisplein": bedroom,
  "/informatie-documenten": lindeRoom,
  "/zoeken": bedroom,
  "/een-dag-bij-zorgkompas": kitchen,
  "/ons-team": conversation,
  "/404": lindeOutside,
};
for (let index = 1; index <= 8; index += 1) {
  heroImages[`/kennisplein/categorie-${index}`] =
    [kitchen, lindeOutside, bedroom, conversation, kitchen, lindeRoom, conversation, bedroom][index - 1];
}

export const heroSourceWidths = [360, 375, 390, 414, 430, 768, 800, 820, 1024, 1180, 1280, 1440, 1920];
export function heroSource(image: HeroImage, width: number): string {
  const name = image.src.split("/").pop()!.replace(/\.webp$/, "");
  return `/images/hero-uniform/${name}-${width}.webp`;
}

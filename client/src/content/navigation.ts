import { woonlocaties } from "./locations";

export type NavigationLink = {
  label: string;
  href: string;
};

export type NavigationItem = NavigationLink & {
  id: string;
  children?: NavigationLink[];
};

export const navigation: NavigationItem[] = [
  {
    id: "begeleiding",
    label: "Aanbod",
    href: "/zorg-en-begeleiding",
    children: [
      { label: "Alle begeleiding", href: "/zorg-en-begeleiding" },
      { label: "24-uursbegeleiding", href: "/24-uursbegeleiding" },
      { label: "Ambulante begeleiding", href: "/ambulante-begeleiding" },
      { label: "Kamers & studio", href: "/wonen-en-studios" },
    ],
  },
  {
    id: "werkwijze",
    label: "Werkwijze",
    href: "/werkwijze",
    children: [
      { label: "Onze werkwijze", href: "/werkwijze" },
      { label: "Een dag bij Zorgkompas", href: "/een-dag-bij-zorgkompas" },
    ],
  },
  {
    id: "locaties",
    label: "Woonlocaties",
    href: "/locaties",
    children: [
      { label: "Alle woonlocaties", href: "/locaties" },
      ...woonlocaties.map(location => ({
        label: `${location.name} · ${location.city}`,
        href: location.href,
      })),
    ],
  },
  {
    id: "over-ons",
    label: "Over ons",
    href: "/over-ons",
    children: [
      { label: "Over Zorgkompas", href: "/over-ons" },
      { label: "Ons team & deskundigheid", href: "/ons-team" },
      { label: "Kwaliteit & ondersteuning", href: "/kwaliteit" },
      { label: "Klachten", href: "/klachten" },
      { label: "Kennis & downloads", href: "/kennisplein" },
      { label: "Vacatures", href: "/werken-bij#vacancies-title" },
      { label: "Stages (MBO & HBO)", href: "/werken-bij#stages" },
    ],
  },
  {
    id: "doelgroepen",
    label: "Voor ouders en verwijzers",
    href: "/voor-ouders",
    children: [
      { label: "Voor jongeren", href: "/voor-jongeren" },
      { label: "Voor ouders & naasten", href: "/voor-ouders" },
      { label: "Verwijzers & gemeenten", href: "/voor-verwijzers" },
      { label: "18 jaar en dan?", href: "/18-jaar-en-dan" },
    ],
  },
  {
    id: "contact",
    label: "Contact & aanmelden",
    href: "/contact",
    children: [
      { label: "Contact", href: "/contact" },
      { label: "Aanmelden", href: "/aanmelden" },
    ],
  },
];

export function isNavigationActive(item: NavigationItem, pathname: string) {
  return (
    item.href === pathname ||
    Boolean(
      item.children?.some(child => child.href.split("#", 1)[0] === pathname)
    )
  );
}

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
    id: "doelgroepen",
    label: "Voor wie",
    href: "/voor-jongeren",
    children: [
      { label: "Jongeren", href: "/voor-jongeren" },
      { label: "Ouders & naasten", href: "/voor-ouders" },
      { label: "Gemeenten & verwijzers", href: "/voor-verwijzers" },
      { label: "18 jaar en dan?", href: "/18-jaar-en-dan" },
    ],
  },
  {
    id: "begeleiding",
    label: "Zorgaanbod",
    href: "/zorg-en-begeleiding",
    children: [
      { label: "Alle begeleiding", href: "/zorg-en-begeleiding" },
      { label: "24-uursbegeleiding", href: "/24-uursbegeleiding" },
      { label: "Ambulante begeleiding", href: "/ambulante-begeleiding" },
      { label: "Kamers & studio", href: "/wonen-en-studios" },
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
    id: "werkwijze",
    label: "Werkwijze",
    href: "/werkwijze",
    children: [
      { label: "Onze werkwijze", href: "/werkwijze" },
      { label: "Een dag bij Zorgkompas", href: "/een-dag-bij-zorgkompas" },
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
      { label: "Kennis & downloads", href: "/kennisplein" },
      { label: "Informatie & documenten", href: "/informatie-documenten" },
      { label: "Klachten", href: "/klachten" },
      { label: "Vacatures", href: "/werken-bij#vacancies-title" },
      { label: "Stages (MBO & HBO)", href: "/werken-bij#stages" },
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

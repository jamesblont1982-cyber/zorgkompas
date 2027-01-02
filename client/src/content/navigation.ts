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
    label: "Begeleiding",
    href: "/zorg-en-begeleiding",
    children: [
      { label: "Wonen met begeleiding", href: "/zorg-en-begeleiding" },
      { label: "24-uursbegeleiding", href: "/24-uursbegeleiding" },
      { label: "Ambulante begeleiding", href: "/ambulante-begeleiding" },
      { label: "Kamers & studio’s", href: "/wonen-en-studios" },
    ],
  },
  {
    id: "locaties",
    label: "Onze locaties",
    href: "/locaties",
    children: [
      ...woonlocaties.map(location => ({
        label: `${location.name} · ${location.city}`,
        href: location.href,
      })),
    ],
  },
  {
    id: "werkwijze",
    label: "Over Zorgkompas",
    href: "/over-ons",
    children: [
      { label: "Onze werkwijze", href: "/werkwijze" },
      { label: "Ons team & deskundigheid", href: "/ons-team" },
      { label: "Mijn verhaal", href: "/mijn-verhaal" },
      { label: "Kennisplein", href: "/kennisplein" },
      { label: "Klachten", href: "/klachten" },
      { label: "Vacatures", href: "/werken-bij" },
      { label: "Stages", href: "/werken-bij#stages" },
    ],
  },
  {
    id: "contact",
    label: "Contact",
    href: "/contact",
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

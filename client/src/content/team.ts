export type TeamRole = {
  id: string;
  title: string;
  focus: string;
  description: string;
  icon:
    | "conversation"
    | "development"
    | "direction"
    | "support"
    | "coordination";
  registration?: string;
};

/** Functies en registratieclaims bevestigd door Zorgkompas op 5 december 2026. */
export const teamRoles: readonly TeamRole[] = [
  {
    id: "gedragswetenschapper",
    title: "Gedragswetenschapper",
    focus: "Gedrag en begeleiding",
    description:
      "Denkt mee over gedrag en ontwikkeling, en over een benadering die aansluit bij de jongere en diens begeleidingsvraag.",
    icon: "conversation",
    registration: "SKJ-geregistreerd",
  },
  {
    id: "orthopedagoog",
    title: "Orthopedagoog",
    focus: "Opvoeding en ontwikkeling",
    description:
      "Brengt kennis van opvoeding en ontwikkeling in bij het afstemmen van de begeleiding op de jongere en diens omgeving.",
    icon: "development",
    registration: "BIG-geregistreerd",
  },
  {
    id: "jeugdzorgwerker-c",
    title: "Jeugdzorgwerker C",
    focus: "Persoonlijke begeleiding",
    description:
      "Begeleidt jongeren bij persoonlijke doelen, dagelijkse vaardigheden en het maken en volgen van afspraken.",
    icon: "direction",
    registration: "SKJ-geregistreerd",
  },
  {
    id: "jeugdzorgwerker-d",
    title: "Jeugdzorgwerker D",
    focus: "Steun in het dagelijks leven",
    description:
      "Ondersteunt jongeren bij het oefenen in het dagelijks leven, het opbouwen van structuur en stappen naar meer zelfstandigheid.",
    icon: "support",
  },
  {
    id: "zorgmanager",
    title: "Zorgmanager",
    focus: "Organisatie en afstemming",
    description:
      "Draagt bij aan de organisatie en afstemming van de zorg, met aandacht voor duidelijke afspraken rond de begeleiding.",
    icon: "coordination",
  },
];

export const teamRolesContent = {
  title: "Verschillende functies, samen rond de jongere",
  intro:
    "Ons team bestaat uit de onderstaande functies. De gedragswetenschapper en orthopedagoog zijn verschillende professionals, ieder met een eigen functie. Wie bij jouw begeleiding betrokken is, bespreek je bij de kennismaking.",
};

export const teamRegistrations = {
  eyebrow: "Registraties en deskundigheid",
  title: "Professionele kennis, begrijpelijk uitgelegd",
  items: [
    {
      id: "skj",
      title: "SKJ-geregistreerde professionals",
      statement:
        "Binnen Zorgkompas Groep zijn SKJ-geregistreerde professionals werkzaam.",
      explanation:
        "SKJ staat voor Stichting Kwaliteitsregister Jeugd. De registratie hoort bij de professional, niet bij de organisatie of automatisch bij ieder teamlid.",
    },
    {
      id: "big",
      title: "Onze orthopedagoog is BIG-geregistreerd",
      statement: "Onze orthopedagoog beschikt over een BIG-registratie.",
      explanation:
        "Dit is een persoonsgebonden beroepsregistratie. Deze vermelding geldt voor onze orthopedagoog; we verbinden er geen extra functietitel of behandelaanbod aan.",
    },
  ],
  note: "Voor jongeren, ouders en verwijzers: vraag gerust wie bij de begeleiding betrokken is en welke deskundigheid bij jouw vraag past. Een registratie vervangt niet het gesprek over passende ondersteuning.",
};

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

/** Functies en registratieclaims bijgewerkt voor Fase 2 (GZ-psycholoog met BIG-registratie en SKJ-geregistreerde medewerkers). */
export const teamRoles: readonly TeamRole[] = [
  {
    id: "gz-psycholoog",
    title: "GZ-psycholoog",
    focus: "Psychologische deskundigheid",
    description:
      "Brengt psychologische deskundigheid in rond ontwikkeling, draagkracht en passende begeleiding, en denkt mee met de jongere, begeleiders en het netwerk over wat helpt in het dagelijks leven.",
    icon: "development",
    registration: "BIG-geregistreerd",
  },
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
    "Ons team bestaat uit zes functies, waaronder onze GZ-psycholoog met BIG-registratie en SKJ-geregistreerde medewerkers. De GZ-psycholoog, gedragswetenschapper en orthopedagoog zijn verschillende professionals, ieder met een eigen functie. Wie bij jouw begeleiding betrokken is, bespreek je bij de kennismaking.",
};

export const teamRegistrations = {
  eyebrow: "Registraties en deskundigheid",
  title: "Professionele kennis, begrijpelijk uitgelegd",
  items: [
    {
      id: "big",
      title: "GZ-psycholoog met BIG-registratie",
      statement:
        "Binnen Zorgkompas Groep is een GZ-psycholoog met BIG-registratie betrokken.",
      explanation:
        "De BIG-registratie is een wettelijke, persoonsgebonden beroepsregistratie. Deze registratie hoort bij de GZ-psycholoog, niet bij de organisatie als geheel of automatisch bij ieder teamlid. We verbinden er geen onbevestigd behandelaanbod aan.",
    },
    {
      id: "skj",
      title: "SKJ-geregistreerde medewerkers",
      statement:
        "Binnen Zorgkompas Groep werken SKJ-geregistreerde medewerkers.",
      explanation:
        "SKJ staat voor Stichting Kwaliteitsregister Jeugd. De registratie hoort bij de professional, niet bij de organisatie of automatisch bij ieder teamlid.",
    },
  ],
  note: "Voor jongeren, ouders en verwijzers: vraag gerust wie bij de begeleiding betrokken is en welke deskundigheid bij jouw vraag past. Een registratie vervangt niet het gesprek over passende ondersteuning.",
};

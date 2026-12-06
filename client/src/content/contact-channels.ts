import { site } from "./site";

export const contactChannels = [
  {
    id: "phone",
    label: "Bel ons",
    text: "Direct telefonisch contact.",
    detail: site.phone,
    href: site.tel,
    external: false,
  },
  {
    id: "whatsapp",
    label: "WhatsApp ons",
    text: "Een bericht sturen voor een eerste vraag.",
    detail: "Algemene vragen en eerste contact",
    href: site.whatsapp,
    external: true,
  },
  {
    id: "email",
    label: "Mail ons",
    text: "Stuur ons een e-mail.",
    detail: site.email,
    href: `mailto:${site.email}`,
    external: false,
  },
] as const;

export const contactRoles = [
  "Ouder/verzorger",
  "Jongere",
  "Verwijzer",
  "Anders",
] as const;
export const extraContactSearchText = contactChannels
  .flatMap(channel => [channel.label, channel.text, channel.detail])
  .concat([
    "Terugbellen of kennismaken bespreekt u via onze contactmogelijkheden. Een afspraak staat pas vast na persoonlijke bevestiging.",
  ])
  .join(" ");

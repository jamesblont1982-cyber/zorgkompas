import { site } from "../content/site";

export type ContactDraft = {
  role: string;
  name: string;
  email: string;
  subject: string;
  message: string;
};

/** Only constructs a draft for the visitor's mail app; does not send or store. */
export function createContactDraft(values: ContactDraft): string {
  const subject = values.subject
    .replace(/[\r\n]+/g, " ")
    .trim()
    .slice(0, 120);
  const body = [
    `Ik ben: ${values.role.trim()}`,
    `Naam: ${values.name.trim()}`,
    `E-mail: ${values.email.trim()}`,
    "",
    "Mijn algemene vraag:",
    values.message.trim(),
  ].join("\n");
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** A successful handoff is not proof of an open app, sending or receipt. */
export function handoffContactDraft(
  values: ContactDraft,
  navigate: (href: string) => void
) {
  const href = createContactDraft(values);
  navigate(href);
  return href;
}

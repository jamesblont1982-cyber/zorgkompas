import React, { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { site, woonlocaties } from "../../content/site";
import { contactChannels, contactRoles } from "../../content/contact-channels";
import { safeContactNote, firstContactNote } from "../../content/contact";
import { handoffContactDraft } from "../../lib/contact-draft";
import "./Contact.css";

export const contactIcons = {
  phone: Phone,
  whatsapp: MessageCircle,
  email: Mail,
};

export function ContactMethods({ compact = false }: { compact?: boolean }) {
  if (compact)
    return (
      <nav
        className="zk-contact-methods-compact"
        aria-label="Bellen, WhatsApp en e-mail"
      >
        {contactChannels.map(channel => {
          const Icon = contactIcons[channel.id];
          return (
            <a
              key={channel.id}
              href={channel.href}
              data-contact-channel={channel.id}
              target={channel.external ? "_blank" : undefined}
              rel={channel.external ? "noopener noreferrer" : undefined}
            >
              <Icon size={18} aria-hidden="true" />
              {channel.label}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          );
        })}
      </nav>
    );
  return (
    <section
      className="zk-contact-methods"
      aria-label="Kies hoe u ons wilt bereiken"
    >
      {contactChannels.map(channel => {
        const Icon = contactIcons[channel.id];
        return (
          <article
            className={`zk-contact-card zk-contact-card-${channel.id}`}
            key={channel.id}
          >
            <span className="zk-contact-icon">
              <Icon size={25} strokeWidth={1.5} aria-hidden="true" />
            </span>
            <h2>{channel.label}</h2>
            <p>{channel.text}</p>
            <p className="zk-contact-detail">{channel.detail}</p>
            <a
              className="button button-dark"
              href={channel.href}
              data-contact-channel={channel.id}
              aria-describedby="contact-general-safety"
              target={channel.external ? "_blank" : undefined}
              rel={channel.external ? "noopener noreferrer" : undefined}
            >
              {channel.label}
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </article>
        );
      })}
    </section>
  );
}

export function ContactContent() {
  const [contactReady, setContactReady] = useState(false);
  useEffect(() => {
    setContactReady(true);
  }, []);
  const [draftStatus, setDraftStatus] = useState<
    "requested" | "blocked" | null
  >(null);
  const search = useSearch();
  const requestedLocation = woonlocaties.find(
    item => item.id === new URLSearchParams(search).get("locatie")
  );
  const requestedSubject = requestedLocation
    ? `Vraag over ${requestedLocation.name} – ${requestedLocation.city}`
    : "";
  const [subject, setSubject] = useState(requestedSubject);
  useEffect(() => {
    setSubject(requestedSubject);
  }, [requestedSubject]);
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    const values = new FormData(event.currentTarget);
    try {
      handoffContactDraft(
        {
          role: String(values.get("role") ?? ""),
          name: String(values.get("name") ?? ""),
          email: String(values.get("email") ?? ""),
          subject: String(values.get("subject") ?? ""),
          message: String(values.get("message") ?? ""),
        },
        href => {
          window.location.href = href;
        }
      );
      setDraftStatus("requested");
    } catch {
      setDraftStatus("blocked");
    }
  };
  return (
    <div className="zk-contact-page">
      <ContactMethods />
      <p id="contact-general-safety" className="zk-contact-safety">
        WhatsApp en e-mail zijn bedoeld voor algemene vragen en eerste contact.{" "}
        {safeContactNote}
      </p>
      <aside className="zk-contact-admission">
        <Link href="/aanmelden" className="text-link">
          Een jongere aanmelden? Bekijk onze aanmeldroute.
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </aside>
      <div className="zk-contact-form-layout">
        <div className="zk-contact-information">
          <section aria-labelledby="contact-visit-title">
            <MapPin size={24} strokeWidth={1.5} aria-hidden="true" />
            <h2 id="contact-visit-title">Bezoek op afspraak</h2>
            <address>
              Openbaar bezoekadres
              <br />
              {site.address}
              <br />
              {site.postalCode} {site.city}
            </address>
            <p>
              Het bezoekadres is niet automatisch het adres van een woonplek.
              Spreek vooraf af waar u wordt verwacht.
            </p>
          </section>
          <section id="kennismaken" aria-labelledby="contact-meeting-title">
            <h3 id="contact-meeting-title">Terugbellen of kennismaken</h3>
            <p>
              Bespreek uw wens via een van de drie contactmogelijkheden
              hierboven. Een terugbeltijd is niet gegarandeerd; een afspraak
              staat pas vast na persoonlijke bevestiging.
            </p>
            <p>
              Er is geen online reservering. Een verzoek wordt niet automatisch
              via de website geregistreerd.
            </p>
          </section>
          <section aria-labelledby="contact-emergency-title">
            <h3 id="contact-emergency-title">Bereikbaarheid en spoed</h3>
            <p>
              Een directe reactie is niet gegarandeerd. Gebruik het
              e-mailconcept, e-mail of WhatsApp niet bij spoed.
            </p>
            <p>
              Ontvangt u al begeleiding? Volg de bereikbaarheids- en
              spoedafspraken die met u zijn gemaakt. Bij acuut levensgevaar: bel{" "}
              <a href="tel:112">112</a>.
            </p>
            <p className="zk-contact-boundary">{firstContactNote}</p>
          </section>
        </div>
        <form
          id="contact-vraag"
          className="contact-form"
          method="post"
          action="/contact"
          tabIndex={-1}
          onSubmit={handleSubmit}
        >
          <h2>Maak een e-mailconcept</h2>
          <p>
            De knop opent een e-mailconcept in uw eigen mailapp. U controleert
            en verstuurt het zelf. Druk daar nog op verzenden; de website
            verstuurt of registreert geen aanvraag.
          </p>
          <noscript>
            <p className="small-note">
              Dit formulier heeft JavaScript nodig om een e-mailconcept te
              maken. De velden zijn daarom uitgeschakeld. Gebruik{" "}
              <a href={`mailto:${site.email}`}>{site.email}</a> of de
              contactmogelijkheden hierboven. Er is niets verstuurd.
            </p>
          </noscript>
          <label htmlFor="contact-role">
            Ik ben
            <select
              id="contact-role"
              name="role"
              required
              defaultValue=""
              disabled={!contactReady}
            >
              <option value="" disabled>
                Kies een optie
              </option>
              {contactRoles.map(role => (
                <option key={role}>{role}</option>
              ))}
            </select>
          </label>
          <label htmlFor="contact-name">
            Naam
            <input
              id="contact-name"
              name="name"
              autoComplete="name"
              maxLength={120}
              required
              disabled={!contactReady}
            />
          </label>
          <label htmlFor="contact-email">
            E-mailadres
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={200}
              required
              disabled={!contactReady}
            />
          </label>
          <label htmlFor="contact-subject">
            Onderwerp
            <input
              id="contact-subject"
              name="subject"
              maxLength={120}
              required
              disabled={!contactReady}
              value={subject}
              onChange={event => setSubject(event.target.value)}
            />
          </label>
          <label htmlFor="contact-message">
            Korte algemene vraag
            <textarea
              id="contact-message"
              name="message"
              aria-describedby="contact-safety"
              rows={4}
              maxLength={1500}
              required
              disabled={!contactReady}
              placeholder="Beschrijf alleen uw algemene vraag, zonder medische details."
            />
          </label>
          <p id="contact-safety" className="small-note">
            {safeContactNote} Vraag eerst hoe u noodzakelijke gevoelige gegevens
            veilig kunt delen.
          </p>
          <button
            type="submit"
            className="button button-dark"
            disabled={!contactReady}
          >
            Open e-mailconcept
            <ArrowUpRight size={17} aria-hidden="true" />
          </button>
          <p className="small-note">
            Lees ook onze <Link href="/privacy">informatie over privacy</Link>.
          </p>
          {draftStatus && (
            <div className="form-status" role="status">
              {draftStatus === "blocked"
                ? "De browser kon de mailapp niet aanroepen. Er is niets verstuurd. Gebruik het e-mailadres bij onze contactgegevens. Uw ingevulde vraag blijft in het formulier staan."
                : "De mailapp is aangeroepen. Er is nog niets verstuurd. Controleer het concept en druk zelf op verzenden. Opent er niets? Gebruik het e-mailadres bij onze contactgegevens."}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

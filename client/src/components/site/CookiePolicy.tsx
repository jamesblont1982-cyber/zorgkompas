import { Link } from "wouter";
import React from "react";
import { ArrowUpRight, CheckCircle2, Cookie, ShieldCheck } from "lucide-react";
import { CookieSettingsLink } from "./CookieBanner";
import "./CookiePolicy.css";

export function CookiePolicy() {
  return (
    <article className="zk-cookie-policy" aria-labelledby="cookiebeleid-title">
      <div className="zk-cookie-policy__intro">
        <span className="zk-cookie-policy__icon" aria-hidden="true"><Cookie size={25} /></span>
        <div>
          <p className="eyebrow">Transparant over cookies</p>
          <h2 id="cookiebeleid-title">Cookiebeleid</h2>
          <p>We gebruiken cookies en vergelijkbare technieken zo beperkt mogelijk. Hieronder staat wat op deze website werkelijk wordt gebruikt.</p>
        </div>
      </div>

      <section className="zk-cookie-policy__section" aria-labelledby="cookiebeleid-keuze">
        <div className="zk-cookie-policy__section-heading"><ShieldCheck size={20} aria-hidden="true" /><h3 id="cookiebeleid-keuze">Uw keuze</h3></div>
        <p>Bij uw eerste bezoek kiest u tussen alle cookies accepteren, voorkeuren instellen of alleen noodzakelijke cookies. Uw keuze wordt lokaal in deze browser opgeslagen. U kunt die keuze later opnieuw openen via <CookieSettingsLink /> in de footer.</p>
      </section>

      <section className="zk-cookie-policy__section" aria-labelledby="cookiebeleid-categorieen">
        <h3 id="cookiebeleid-categorieen">Welke categorieën gebruiken we?</h3>
        <div className="zk-cookie-policy__cards">
          <div className="zk-cookie-policy__card"><CheckCircle2 size={20} aria-hidden="true" /><h4>Noodzakelijk</h4><p>De website gebruikt lokale opslag om uw cookiekeuze te bewaren. Op het beveiligde medewerkersportaal kunnen daarnaast sessiecookies nodig zijn voor inloggen. Deze functies werken niet zonder deze opslag.</p><dl><div><dt>Bewaartermijn</dt><dd>Tot u de keuze wijzigt; een portaalinlogsessie volgt de ingestelde sessietermijn.</dd></div><div><dt>Partij</dt><dd>Zorgkompas Groep en het hostingplatform.</dd></div></dl></div>
          <div className="zk-cookie-policy__card"><CheckCircle2 size={20} aria-hidden="true" /><h4>Analytisch</h4><p>Na uw toestemming laden we Google Analytics 4 met Measurement ID G-52C320LNBE. We meten paginaweergaven en bezoeken voor geanonimiseerde statistieken. Google-signalen en advertentiepersonalisatie zijn uitgeschakeld.</p><dl><div><dt>Cookies</dt><dd>Google Analytics kan onder meer _ga, _ga_* en tijdelijke meetcookies plaatsen.</dd></div><div><dt>Bewaartermijn</dt><dd>De standaardtermijn van Google Analytics is doorgaans maximaal 2 jaar; tijdelijke cookies kunnen korter blijven bestaan.</dd></div><div><dt>Partij</dt><dd>Google Ireland Limited en Google LLC.</dd></div></dl></div>
          <div className="zk-cookie-policy__card"><CheckCircle2 size={20} aria-hidden="true" /><h4>Marketing</h4><p>Momenteel gebruikt Zorgkompas Groep geen marketingcookies, advertentiepixels of remarketingdiensten. Daarom wordt in deze categorie nu niets geladen.</p><dl><div><dt>Bewaartermijn</dt><dd>Niet van toepassing.</dd></div><div><dt>Partij</dt><dd>Geen marketingpartij actief op deze website.</dd></div></dl></div>
        </div>
      </section>

      <section className="zk-cookie-policy__section" aria-labelledby="cookiebeleid-extern">
        <h3 id="cookiebeleid-extern">Externe links en diensten</h3>
        <p>Links naar WhatsApp, LinkedIn, Google Maps, overheidswebsites en andere bronnen openen pas na een bewuste klik. Deze links plaatsen op zichzelf geen trackingcookies op deze website. Een externe website heeft wel een eigen privacy- en cookiebeleid. Er wordt geen ingesloten YouTube-, Vimeo-, Maps- of socialmediafeed automatisch geladen.</p>
      </section>

      <section className="zk-cookie-policy__section" aria-labelledby="cookiebeleid-intrekken">
        <h3 id="cookiebeleid-intrekken">Toestemming intrekken of gegevens verwijderen</h3>
        <p>Open onderaan elke publieke pagina <CookieSettingsLink /> en zet Analytische cookies en Marketingcookies uit. Bij het intrekken van analytische toestemming stopt de GA4-loader en verwijdert de website bekende GA4-cookies waar dat vanuit de browser mogelijk is. U kunt ook de websitegegevens en cookies in uw browserinstellingen verwijderen.</p>
        <p>Voor vragen over privacy of een rechtenverzoek kunt u mailen naar <a href="mailto:info@zorgkompasgroep.nl">info@zorgkompasgroep.nl</a>. Dit cookiebeleid is algemene informatie en geen formeel juridisch advies.</p>
      </section>

      <div className="zk-cookie-policy__actions"><Link className="button button-dark" href="/privacy">Lees ook onze privacyverklaring <ArrowUpRight size={17} aria-hidden="true" /></Link><Link className="text-link" href="/">Terug naar de homepage <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
      <p className="zk-cookie-policy__updated">Laatst bijgewerkt: 26 december 2026.</p>
    </article>
  );
}

import React from "react";
import { ArrowUpRight, Download, FileText } from "lucide-react";
import { Link } from "wouter";
import { downloads } from "../../content/downloads";
import "./function-additions.css";

const factsheet = downloads.find(document => document.id === "aanmeldfactsheet");

export function DownloadLibrary() {
  return (
    <div className="zk-downloads">
      {downloads.map(document => (
        <article className="zk-document" key={document.id}>
          <FileText size={30} aria-hidden="true" />
          <div className="zk-document-copy">
            <h3>{document.title}</h3>
            <p>{document.description}</p>
            <p className="zk-document-meta">
              {document.type} · {document.pages} A4-pagina’s ·{" "}
              {document.language} · {Math.ceil(document.bytes / 1024)} kB
              <br />
              Versie {document.version} · {document.date}
            </p>
            <div className="zk-document-actions">
              <a
                className="button button-dark button-small"
                href={document.href}
                download
              >
                Download PDF <Download size={16} aria-hidden="true" />
              </a>
              <a
                className="text-link"
                href={document.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open PDF <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <a className="text-link" href={document.sourceHref} download>
                Bewerkbare bron (ODT) <Download size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </article>
      ))}
      <p className="small-note">
        Op een iPhone kan een PDF eerst openen. Kies dan ‘Deel’ en ‘Bewaar in
        Bestanden’. De ODT-bron is te bewerken met bijvoorbeeld het gratis
        LibreOffice. De QR-code in de factsheet verwijst naar de openbare
        aanmeldpagina.
      </p>
      <p className="small-note">
        Liever op de website lezen? Bekijk{" "}
        <Link href="/zorg-en-begeleiding">onze begeleiding</Link>,{" "}
        <Link href="/locaties">beide woonlocaties</Link>,{" "}
        <Link href="/aanmelden">de aanmeldstappen</Link>,{" "}
        <Link href="/18-jaar-en-dan">18 jaar en dan?</Link>,{" "}
        <Link href="/ons-team">kwaliteit & registraties</Link>,{" "}
        <Link href="/klachten">klachtenregeling</Link>,{" "}
        <Link href="/privacy">privacyverklaring</Link> en{" "}
        <Link href="/toegankelijkheid">toegankelijkheid</Link>.
      </p>
    </div>
  );
}

export function FactsheetLink() {
  return (
    <aside className="zk-inline-resource">
      <FileText size={23} aria-hidden="true" />
      <div>
        <strong>Alles kort op een rij</strong>
        <p>
          Onze begeleiding, woonlocaties en de aanmeldroute in één factsheet van
          twee A4-pagina’s.
        </p>
        {factsheet && (
          <a
            className="button button-dark button-small"
            href={factsheet.href}
            download
          >
            Download PDF <Download size={16} aria-hidden="true" />
          </a>
        )}
        <Link href="/informatie-documenten#zorgkompas-documenten" className="text-link">
          Bekijk de factsheet & downloads{" "}
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}

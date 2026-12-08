import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ClipboardList,
  Download,
  FileText,
  FolderLock,
  GraduationCap,
  LockKeyhole,
  LogOut,
  Mail,
  Megaphone,
  Phone,
  ShieldCheck,
  Settings,
  Upload,
  UsersRound,
} from "lucide-react";
import { startLogin } from "../const";
import { useAuth } from "../_core/hooks/useAuth";
import { trpc } from "../lib/trpc";
import "./EmployeePortal.css";

function PortalFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="employee-portal-page">
      <header className="employee-portal-header">
        <a className="employee-portal-brand" href="/" aria-label="Terug naar Zorgkompas Groep">
          <img src="/official/zorgkompas-groep-logo.jpg" alt="Zorgkompas Groep" />
        </a>
        <span className="employee-portal-label">Medewerkersportaal</span>
      </header>
      <main className="employee-portal-main" id="main-content" tabIndex={-1}>
        {children}
      </main>
      <footer className="employee-portal-footer">
        <span>Interne medewerkersomgeving</span>
        <span>·</span>
        <a href="/">Zorgkompas Groep</a>
      </footer>
    </div>
  );
}

function PortalLoading() {
  return (
    <section className="employee-portal-card" aria-busy="true" aria-live="polite">
      <div className="employee-portal-icon" aria-hidden="true">
        <LockKeyhole size={24} />
      </div>
      <p className="employee-portal-eyebrow">Beveiligde omgeving</p>
      <h1>Toegang controleren</h1>
      <p>Een moment. We controleren uw beveiligde sessie.</p>
      <div className="employee-portal-loading" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </section>
  );
}

function SignedOut() {
  return (
    <section className="employee-portal-card">
      <div className="employee-portal-icon" aria-hidden="true">
        <LockKeyhole size={24} />
      </div>
      <p className="employee-portal-eyebrow">Beveiligde omgeving</p>
      <h1>Inloggen voor medewerkers</h1>
      <p>
        Dit portaal is alleen beschikbaar voor bevoegde medewerkers van
        Zorgkompas Groep. Log in met uw bestaande Manus-account om uw toegang
        te laten controleren.
      </p>
      <button className="employee-portal-primary" type="button" onClick={() => startLogin()}>
        Inloggen
        <ArrowRight size={18} aria-hidden="true" />
      </button>
      <p className="employee-portal-note">
        Heeft u nog geen toegang? Neem contact op met de interne beheerder.
      </p>
    </section>
  );
}

function AccessDenied({
  status,
  logout,
}: {
  status: "pending" | "suspended" | "not-approved";
  logout: () => Promise<void>;
}) {
  const copy = {
    pending: {
      title: "Toegang wordt nog beoordeeld",
      text: "Uw account is bekend, maar de toegang tot het medewerkersportaal is nog niet geactiveerd.",
    },
    suspended: {
      title: "Toegang tijdelijk geblokkeerd",
      text: "Uw toegang tot het medewerkersportaal is tijdelijk geblokkeerd. Neem contact op met de interne beheerder.",
    },
    "not-approved": {
      title: "Geen portaaltoegang",
      text: "Voor dit account is geen actieve medewerkersbevoegdheid geregistreerd. Interne website-inhoud blijft afgeschermd.",
    },
  }[status];

  return (
    <section className="employee-portal-card">
      <div className="employee-portal-icon employee-portal-icon-muted" aria-hidden="true">
        <ShieldCheck size={24} />
      </div>
      <p className="employee-portal-eyebrow">Toegangscontrole</p>
      <h1>{copy.title}</h1>
      <p>{copy.text}</p>
      <button className="employee-portal-secondary" type="button" onClick={() => void logout()}>
        <LogOut size={17} aria-hidden="true" />
        Uitloggen
      </button>
    </section>
  );
}

const portalLinks = {
  shiftbase: "https://app.shiftbase.com/",
  zilliz: "https://zilliz.app/zilliz/",
} as const;

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function DocumentsLibrary() {
  const documentsQuery = trpc.portal.documents.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });
  const [selectedDocumentId, setSelectedDocumentId] = useState<number | null>(null);
  const downloadQuery = trpc.portal.documentDownload.useQuery(
    { documentId: selectedDocumentId ?? 0 },
    {
      enabled: selectedDocumentId !== null,
      retry: false,
      refetchOnWindowFocus: false,
    },
  );

  return (
    <section className="employee-portal-module employee-portal-module-wide" aria-labelledby="documents-title">
      <div className="employee-portal-module-heading">
        <span className="employee-portal-module-icon" aria-hidden="true">
          <FolderLock size={20} />
        </span>
        <div>
          <p className="employee-portal-eyebrow">Afgeschermde bibliotheek</p>
          <h2 id="documents-title">Documenten</h2>
        </div>
      </div>
      <p className="employee-portal-module-intro">
        Protocollen, formulieren en werkinstructies worden hier alleen voor
        bevoegde medewerkers beschikbaar gemaakt.
      </p>
      {documentsQuery.isLoading ? (
        <p className="employee-portal-empty">Documenten worden geladen.</p>
      ) : documentsQuery.error ? (
        <p className="employee-portal-empty">Documenten konden niet worden geladen.</p>
      ) : documentsQuery.data?.length ? (
        <div className="employee-portal-document-list">
          {documentsQuery.data.map(document => {
            const isSelected = selectedDocumentId === document.id;
            const hasDownload = isSelected && downloadQuery.data;
            return (
              <article className="employee-portal-document" key={document.id}>
                <div className="employee-portal-document-main">
                  <span className="employee-portal-record-label">{document.category}</span>
                  <h3>{document.title}</h3>
                  {document.description && <p>{document.description}</p>}
                  <span className="employee-portal-document-meta">
                    {document.version ? `Versie ${document.version} · ` : ""}
                    {formatFileSize(document.fileSizeBytes)} · {document.mimeType}
                  </span>
                </div>
                <div className="employee-portal-document-action">
                  {hasDownload ? (
                    <a
                      className="employee-portal-download-link"
                      href={downloadQuery.data.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Download size={16} aria-hidden="true" />
                      Downloaden
                    </a>
                  ) : (
                    <button
                      className="employee-portal-secondary employee-portal-download-button"
                      type="button"
                      onClick={() => setSelectedDocumentId(document.id)}
                      disabled={isSelected && downloadQuery.isLoading}
                    >
                      <Download size={16} aria-hidden="true" />
                      {isSelected && downloadQuery.isLoading ? "Link maken…" : "Downloadlink"}
                    </button>
                  )}
                  {isSelected && downloadQuery.error && (
                    <span className="employee-portal-download-error" role="alert">
                      Downloadlink kon niet worden gemaakt.
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="employee-portal-empty">Er zijn nog geen documenten geplaatst.</p>
      )}
    </section>
  );
}

function AdminPanel() {
  const utils = trpc.useUtils();
  const adminQuery = trpc.portal.admin.overview.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const accessQuery = trpc.portal.admin.access.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const refresh = () => { void adminQuery.refetch(); void accessQuery.refetch(); void utils.portal.content.invalidate(); void utils.portal.documents.invalidate(); };
  const announcementMutation = trpc.portal.admin.createAnnouncement.useMutation({ onSuccess: refresh });
  const contactMutation = trpc.portal.admin.createContact.useMutation({ onSuccess: refresh });
  const trainingMutation = trpc.portal.admin.createTraining.useMutation({ onSuccess: refresh });
  const uploadMutation = trpc.portal.admin.uploadDocument.useMutation({ onSuccess: refresh });
  const announcementStatusMutation = trpc.portal.admin.updateAnnouncement.useMutation({ onSuccess: refresh });
  const documentStatusMutation = trpc.portal.admin.updateDocument.useMutation({ onSuccess: refresh });
  const accessMutation = trpc.portal.admin.setAccess.useMutation({ onSuccess: refresh });
  const [announcement, setAnnouncement] = useState({ title: "", body: "", publish: false });
  const [contact, setContact] = useState({ name: "", role: "", phone: "", email: "", publish: false });
  const [training, setTraining] = useState({ title: "", category: "", description: "", publish: false });
  const [document, setDocument] = useState({ title: "", category: "", version: "", publish: false, file: null as File | null });
  const [notice, setNotice] = useState("");
  const failSafe = (error: unknown) => setNotice(error instanceof Error ? error.message : "Opslaan is niet gelukt.");

  const submitAnnouncement = (event: React.FormEvent) => { event.preventDefault(); setNotice(""); announcementMutation.mutate({ title: announcement.title, body: announcement.body, status: announcement.publish ? "published" : "draft" }, { onError: failSafe, onSuccess: () => setAnnouncement({ title: "", body: "", publish: false }) }); };
  const submitContact = (event: React.FormEvent) => { event.preventDefault(); setNotice(""); contactMutation.mutate({ name: contact.name, role: contact.role, phone: contact.phone || undefined, email: contact.email || undefined, visibility: contact.publish ? "visible" : "hidden" }, { onError: failSafe, onSuccess: () => setContact({ name: "", role: "", phone: "", email: "", publish: false }) }); };
  const submitTraining = (event: React.FormEvent) => { event.preventDefault(); setNotice(""); trainingMutation.mutate({ title: training.title, category: training.category, description: training.description || undefined, status: training.publish ? "published" : "draft" }, { onError: failSafe, onSuccess: () => setTraining({ title: "", category: "", description: "", publish: false }) }); };
  const submitDocument = async (event: React.FormEvent) => {
    event.preventDefault(); setNotice("");
    if (!document.file) { setNotice("Kies eerst een document."); return; }
    if (document.file.size > 10 * 1024 * 1024) { setNotice("Het document mag maximaal 10 MB zijn."); return; }
    const allowed = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation"];
    if (!allowed.includes(document.file.type)) { setNotice("Dit bestandstype wordt niet ondersteund."); return; }
    const dataBase64 = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(",")[1] || ""); reader.onerror = reject; reader.readAsDataURL(document.file as File); });
    uploadMutation.mutate({ title: document.title, category: document.category, version: document.version || undefined, originalFileName: document.file.name, mimeType: document.file.type as "application/pdf", dataBase64, status: document.publish ? "published" : "draft" }, { onError: failSafe, onSuccess: () => setDocument({ title: "", category: "", version: "", publish: false, file: null }) });
  };

  return <section className="employee-portal-admin" aria-labelledby="admin-title">
    <div className="employee-portal-module-heading"><span className="employee-portal-module-icon" aria-hidden="true"><Settings size={20} /></span><div><p className="employee-portal-eyebrow">Alleen portaalbeheerders</p><h2 id="admin-title">Portaalbeheer</h2></div></div>
    <p className="employee-portal-module-intro">Maak interne inhoud aan als concept, publiceer pas na controle en archiveer verouderde items. Voeg geen cliëntgegevens, BSN’s of medische informatie toe.</p>
    {notice && <p className="employee-portal-admin-notice" role="alert">{notice}</p>}
    <div className="employee-portal-admin-grid">
      <form className="employee-portal-admin-form" onSubmit={submitAnnouncement}><h3>Mededeling</h3><label>Titel<input required maxLength={200} value={announcement.title} onChange={e => setAnnouncement({ ...announcement, title: e.target.value })} /></label><label>Tekst<textarea required maxLength={20000} rows={4} value={announcement.body} onChange={e => setAnnouncement({ ...announcement, body: e.target.value })} /></label><label className="employee-portal-checkbox"><input type="checkbox" checked={announcement.publish} onChange={e => setAnnouncement({ ...announcement, publish: e.target.checked })} /> Direct publiceren</label><button className="employee-portal-primary" type="submit">Opslaan</button></form>
      <form className="employee-portal-admin-form" onSubmit={submitContact}><h3>Intern contact</h3><label>Naam<input required maxLength={160} value={contact.name} onChange={e => setContact({ ...contact, name: e.target.value })} /></label><label>Functie<input required maxLength={160} value={contact.role} onChange={e => setContact({ ...contact, role: e.target.value })} /></label><label>Telefoon<input maxLength={40} value={contact.phone} onChange={e => setContact({ ...contact, phone: e.target.value })} /></label><label>E-mail<input type="email" maxLength={320} value={contact.email} onChange={e => setContact({ ...contact, email: e.target.value })} /></label><label className="employee-portal-checkbox"><input type="checkbox" checked={contact.publish} onChange={e => setContact({ ...contact, publish: e.target.checked })} /> Zichtbaar maken</label><button className="employee-portal-primary" type="submit">Opslaan</button></form>
      <form className="employee-portal-admin-form" onSubmit={submitTraining}><h3>Opleiding of certificaat</h3><label>Titel<input required maxLength={200} value={training.title} onChange={e => setTraining({ ...training, title: e.target.value })} /></label><label>Categorie<input required maxLength={100} placeholder="Bijvoorbeeld BHV" value={training.category} onChange={e => setTraining({ ...training, category: e.target.value })} /></label><label>Toelichting<textarea maxLength={20000} rows={3} value={training.description} onChange={e => setTraining({ ...training, description: e.target.value })} /></label><label className="employee-portal-checkbox"><input type="checkbox" checked={training.publish} onChange={e => setTraining({ ...training, publish: e.target.checked })} /> Direct publiceren</label><button className="employee-portal-primary" type="submit">Opslaan</button></form>
      <form className="employee-portal-admin-form" onSubmit={submitDocument}><h3>Privé document</h3><label>Titel<input required maxLength={200} value={document.title} onChange={e => setDocument({ ...document, title: e.target.value })} /></label><label>Categorie<input required maxLength={100} placeholder="Protocol, formulier of werkinstructie" value={document.category} onChange={e => setDocument({ ...document, category: e.target.value })} /></label><label>Versie<input maxLength={40} value={document.version} onChange={e => setDocument({ ...document, version: e.target.value })} /></label><label>Bestand<input required type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx" onChange={e => setDocument({ ...document, file: e.target.files?.[0] ?? null })} /></label><label className="employee-portal-checkbox"><input type="checkbox" checked={document.publish} onChange={e => setDocument({ ...document, publish: e.target.checked })} /> Direct publiceren</label><button className="employee-portal-primary" type="submit" disabled={uploadMutation.isPending}><Upload size={16} /> {uploadMutation.isPending ? "Uploaden…" : "Privé opslaan"}</button></form>
    </div>
    <div className="employee-portal-admin-lists"><div><h3>Toegang beheren</h3>{accessQuery.data?.length ? accessQuery.data.map(account => <div className="employee-portal-admin-row" key={account.userId}><span><strong>{account.name || "Naamloos account"}</strong><small>{account.email || "Geen e-mail bekend"}</small></span><select value={account.status ?? "pending"} onChange={e => accessMutation.mutate({ userId: account.userId, status: e.target.value as "pending" | "active" | "suspended", role: account.role ?? "employee" })} aria-label={`Toegang voor ${account.name || account.userId}`}><option value="pending">In afwachting</option><option value="active">Actief</option><option value="suspended">Geblokkeerd</option></select></div>) : <p className="employee-portal-empty">Er zijn nog geen gebruikersrecords om te beheren.</p>}</div><div><h3>Recente inhoud</h3>{adminQuery.data && <p className="employee-portal-admin-summary">{adminQuery.data.announcements.length} mededelingen · {adminQuery.data.contacts.length} contacten · {adminQuery.data.training.length} opleidingen · {adminQuery.data.documents.length} documenten</p>}{adminQuery.data?.announcements.slice(0, 5).map(item => <div className="employee-portal-admin-row" key={`a-${item.id}`}><span><strong>{item.title}</strong><small>Mededeling · {item.status}</small></span>{item.status !== "published" && <button type="button" className="employee-portal-admin-action" onClick={() => announcementStatusMutation.mutate({ id: item.id, status: "published" })}>Publiceren</button>}</div>)}{adminQuery.data?.documents.slice(0, 5).map(item => <div className="employee-portal-admin-row" key={`d-${item.id}`}><span><strong>{item.title}</strong><small>Document · {item.status}</small></span>{item.status !== "published" && <button type="button" className="employee-portal-admin-action" onClick={() => documentStatusMutation.mutate({ id: item.id, status: "published" })}>Publiceren</button>}</div>)}</div></div>
  </section>;
}

function PortalShell({ logout, isAdmin }: { logout: () => Promise<void>; isAdmin: boolean }) {
  const contentQuery = trpc.portal.content.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });
  const content = contentQuery.data;

  return (
    <div className="employee-portal-shell">
      <div className="employee-portal-shell-heading">
        <div>
          <p className="employee-portal-eyebrow">Beveiligde werkplek</p>
          <h1>Welkom in het medewerkersportaal</h1>
          <p className="employee-portal-intro">
            Vanuit één rustige plek naar de systemen en interne informatie die u
            voor uw werk nodig heeft.
          </p>
        </div>
        <div className="employee-portal-status" role="status">
          <span className="employee-portal-status-dot" aria-hidden="true" />
          Toegang bevestigd
        </div>
      </div>

      <nav className="employee-portal-nav" aria-label="Navigatie medewerkersportaal">
        <a className="employee-portal-nav-link employee-portal-nav-link-active" href="#overzicht">
          Overzicht
        </a>
        <a className="employee-portal-nav-link" href="#externe-systemen">
          Werkapps
        </a>
          <span className="employee-portal-nav-note">Beveiligde interne informatie</span>
      </nav>

      <section className="employee-portal-overview" id="overzicht" aria-labelledby="overview-title">
        <div className="employee-portal-section-heading">
          <div>
            <p className="employee-portal-eyebrow">Snel naar</p>
            <h2 id="overview-title">Uw werkapps</h2>
          </div>
          <span className="employee-portal-section-count">2 directe koppelingen</span>
        </div>

        <div className="employee-portal-tile-grid" id="externe-systemen">
          <a
            className="employee-portal-tile employee-portal-tile-shiftbase"
            href={portalLinks.shiftbase}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="employee-portal-tile-icon" aria-hidden="true">
              <CalendarDays size={24} />
            </span>
            <span className="employee-portal-tile-content">
              <strong>Shiftbase</strong>
              <span>Rooster, uren en verlof</span>
            </span>
            <ArrowUpRight className="employee-portal-tile-arrow" size={20} aria-hidden="true" />
          </a>
          <a
            className="employee-portal-tile employee-portal-tile-zilliz"
            href={portalLinks.zilliz}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="employee-portal-tile-icon" aria-hidden="true">
              <ClipboardList size={24} />
            </span>
            <span className="employee-portal-tile-content">
              <strong>ZilliZ</strong>
              <span>Veilig naar het ZilliZ ECD</span>
            </span>
            <ArrowUpRight className="employee-portal-tile-arrow" size={20} aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="employee-portal-coming-soon" aria-labelledby="coming-soon-title">
        <div className="employee-portal-coming-soon-icon" aria-hidden="true">
          <FileText size={22} />
        </div>
        <div>
          <p className="employee-portal-eyebrow">Rustig opgebouwd</p>
          <h2 id="coming-soon-title">Interne informatie op één beveiligde plek</h2>
          <p>
            Mededelingen, interne contactgegevens, opleidingen en documenten
            wordt afzonderlijk en beveiligd beheerd. Beheerders publiceren alleen gecontroleerde inhoud.
          </p>
        </div>
        <UsersRound className="employee-portal-coming-soon-mark" size={28} aria-hidden="true" />
      </section>

      <div className="employee-portal-content-grid">
        <section className="employee-portal-module" aria-labelledby="announcements-title">
          <div className="employee-portal-module-heading">
            <span className="employee-portal-module-icon" aria-hidden="true">
              <Megaphone size={20} />
            </span>
            <div>
              <p className="employee-portal-eyebrow">Op de hoogte</p>
              <h2 id="announcements-title">Mededelingen</h2>
            </div>
          </div>
          {contentQuery.isLoading ? (
            <p className="employee-portal-empty">Mededelingen worden geladen.</p>
          ) : contentQuery.error ? (
            <p className="employee-portal-empty">Mededelingen konden niet worden geladen.</p>
          ) : content?.announcements.length ? (
            <div className="employee-portal-record-list">
              {content.announcements.map(announcement => (
                <article className="employee-portal-record" key={announcement.id}>
                  <h3>{announcement.title}</h3>
                  <p>{announcement.body}</p>
                  {announcement.publishedAt && (
                    <time dateTime={announcement.publishedAt.toISOString()}>
                      Gepubliceerd op {announcement.publishedAt.toLocaleDateString("nl-NL")}
                    </time>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <p className="employee-portal-empty">Er zijn nog geen mededelingen geplaatst.</p>
          )}
        </section>

        <section className="employee-portal-module" aria-labelledby="contacts-title">
          <div className="employee-portal-module-heading">
            <span className="employee-portal-module-icon" aria-hidden="true">
              <Phone size={20} />
            </span>
            <div>
              <p className="employee-portal-eyebrow">Samen bereikbaar</p>
              <h2 id="contacts-title">Interne contacten</h2>
            </div>
          </div>
          {contentQuery.isLoading ? (
            <p className="employee-portal-empty">Contactgegevens worden geladen.</p>
          ) : contentQuery.error ? (
            <p className="employee-portal-empty">Contactgegevens konden niet worden geladen.</p>
          ) : content?.contacts.length ? (
            <div className="employee-portal-record-list">
              {content.contacts.map(contact => (
                <article className="employee-portal-record" key={contact.id}>
                  <h3>{contact.name}</h3>
                  <p>{contact.role}{contact.department ? ` · ${contact.department}` : ""}</p>
                  <div className="employee-portal-contact-actions">
                    {contact.phone && <a href={`tel:${contact.phone}`}><Phone size={15} aria-hidden="true" />{contact.phone}</a>}
                    {contact.email && <a href={`mailto:${contact.email}`}><Mail size={15} aria-hidden="true" />{contact.email}</a>}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="employee-portal-empty">Er zijn nog geen interne contactgegevens geplaatst.</p>
          )}
        </section>

        <section className="employee-portal-module employee-portal-module-wide" aria-labelledby="training-title">
          <div className="employee-portal-module-heading">
            <span className="employee-portal-module-icon" aria-hidden="true">
              <GraduationCap size={20} />
            </span>
            <div>
              <p className="employee-portal-eyebrow">Leren en bijhouden</p>
              <h2 id="training-title">Opleidingen, BHV en certificaten</h2>
            </div>
          </div>
          {contentQuery.isLoading ? (
            <p className="employee-portal-empty">Opleidingsinformatie wordt geladen.</p>
          ) : contentQuery.error ? (
            <p className="employee-portal-empty">Opleidingsinformatie kon niet worden geladen.</p>
          ) : content?.training.length ? (
            <div className="employee-portal-training-grid">
              {content.training.map(item => (
                <article className="employee-portal-record" key={item.id}>
                  <span className="employee-portal-record-label">{item.category}</span>
                  <h3>{item.title}</h3>
                  {item.description && <p>{item.description}</p>}
                  {item.renewalNote && <p className="employee-portal-record-note">{item.renewalNote}</p>}
                  {item.validUntil && <time dateTime={item.validUntil.toISOString()}>Geldig tot {item.validUntil.toLocaleDateString("nl-NL")}</time>}
                  {item.linkUrl && <a className="employee-portal-record-link" href={item.linkUrl} target="_blank" rel="noopener noreferrer">Meer informatie <ArrowUpRight size={15} aria-hidden="true" /></a>}
                </article>
              ))}
            </div>
          ) : (
            <p className="employee-portal-empty">Er zijn nog geen opleidingen of certificaatgegevens geplaatst.</p>
          )}
        </section>
      </div>

      <DocumentsLibrary />

      {isAdmin && <AdminPanel />}

      <button className="employee-portal-secondary employee-portal-logout" type="button" onClick={() => void logout()}>
        <LogOut size={17} aria-hidden="true" />
        Uitloggen
      </button>
    </div>
  );
}

function ActiveAccess({ logout }: { logout: () => Promise<void> }) {
  const sessionQuery = trpc.portal.session.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });

  if (sessionQuery.isLoading) return <PortalLoading />;

  if (sessionQuery.error || !sessionQuery.data) {
    return (
      <section className="employee-portal-card" role="alert">
        <div className="employee-portal-icon employee-portal-icon-muted" aria-hidden="true">
          <LockKeyhole size={24} />
        </div>
        <p className="employee-portal-eyebrow">Beveiligde omgeving</p>
        <h1>Sessie kon niet worden bevestigd</h1>
        <p>De interne omgeving is niet geopend. Log uit en probeer opnieuw.</p>
        <button className="employee-portal-secondary" type="button" onClick={() => void logout()}>
          <LogOut size={17} aria-hidden="true" />
          Uitloggen
        </button>
      </section>
    );
  }

  return <PortalShell logout={logout} isAdmin={sessionQuery.data.role === "portal_admin"} />;
}

function EmployeePortalClient() {
  const { loading, user, logout } = useAuth();
  const accessQuery = trpc.portal.access.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
    refetchOnWindowFocus: false,
  });

  if (loading) return <PortalLoading />;
  if (!user) return <SignedOut />;
  if (accessQuery.isLoading) return <PortalLoading />;

  if (accessQuery.error || !accessQuery.data) {
    return (
      <section className="employee-portal-card" role="alert">
        <div className="employee-portal-icon employee-portal-icon-muted" aria-hidden="true">
          <LockKeyhole size={24} />
        </div>
        <p className="employee-portal-eyebrow">Beveiligde omgeving</p>
        <h1>Toegang kon niet worden gecontroleerd</h1>
        <p>Er is geen interne informatie geopend. Probeer het later opnieuw.</p>
        <button className="employee-portal-secondary" type="button" onClick={() => void logout()}>
          <LogOut size={17} aria-hidden="true" />
          Uitloggen
        </button>
      </section>
    );
  }

  const deniedStatus =
    accessQuery.data.status === "pending" || accessQuery.data.status === "suspended"
      ? accessQuery.data.status
      : "not-approved";

  return accessQuery.data.authorized ? (
    <ActiveAccess logout={logout} />
  ) : (
    <AccessDenied status={deniedStatus} logout={logout} />
  );
}

export default function EmployeePortal() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  return <PortalFrame>{hydrated ? <EmployeePortalClient /> : <PortalLoading />}</PortalFrame>;
}

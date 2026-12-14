import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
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
import { getPortalDocumentSection, PORTAL_DOCUMENT_CATEGORIES, PORTAL_TRAINING_CATEGORIES } from "@shared/portal";
import { useAuth } from "../_core/hooks/useAuth";
import { trpc } from "../lib/trpc";
import { Logo } from "../components/site/Shell";
import "./EmployeePortal.css";

const DocumentsLibrary = lazy(() => import("./DocumentsLibrary"));

function PortalFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="employee-portal-page">
      <header className="employee-portal-header">
        <div className="employee-portal-brand"><Logo /></div>
        <Link className="employee-portal-label" href="/medewerkers">Medewerkersportaal</Link>
      </header>
      <main className="employee-portal-main" id="main-content" tabIndex={-1}>
        {children}
      </main>
      <footer className="employee-portal-footer">
        <span>Interne medewerkersomgeving</span>
        <span>·</span>
        <Link href="/">Zorgkompas Groep</Link>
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
  const utils = trpc.useUtils();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const loginMutation = trpc.auth.employeeLogin.useMutation({
    onSuccess: async () => { setNotice(null); await utils.auth.me.invalidate(); },
    onError: error => setNotice(error.message),
  });
  return (
    <section className="employee-portal-card">
      <div className="employee-portal-icon" aria-hidden="true">
        <LockKeyhole size={24} />
      </div>
      <p className="employee-portal-eyebrow">Beveiligde omgeving</p>
      <h1>Inloggen voor medewerkers</h1>
      <p>Dit portaal is alleen beschikbaar voor bevoegde medewerkers van Zorgkompas Groep. Log in met uw werkmail en persoonlijke wachtwoord.</p>
      {notice && <p className="employee-portal-admin-notice" role="alert">{notice}</p>}
      <form className="employee-portal-admin-form" onSubmit={event => { event.preventDefault(); loginMutation.mutate({ email, password }); }}>
        <label>Werkmail<input required type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} /></label>
        <label>Wachtwoord<input required type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} /></label>
        <button className="employee-portal-primary" type="submit" disabled={loginMutation.isPending}>{loginMutation.isPending ? "Inloggen…" : "Inloggen"}<ArrowRight size={18} aria-hidden="true" /></button>
      </form>
      <p className="employee-portal-note">
        <Link href="/medewerkers/wachtwoord-vergeten">Wachtwoord vergeten?</Link><br />
        Heeft u nog geen uitnodiging? Neem contact op met de interne beheerder.
      </p>
    </section>
  );
}

function PasswordResetRequest() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const mutation = trpc.auth.requestEmployeePasswordReset.useMutation({ onSuccess: () => setSent(true) });
  return <section className="employee-portal-card"><div className="employee-portal-icon" aria-hidden="true"><Mail size={24} /></div><p className="employee-portal-eyebrow">Account herstellen</p><h1>Wachtwoord vergeten?</h1><p>Vul uw werkmail in. Als het adres bij een actief medewerkersaccount hoort, ontvangt u een beveiligde resetlink.</p>{sent ? <p className="employee-portal-admin-notice" role="status">Als het account bestaat, is een resetlink verzonden. Controleer ook uw ongewenste e-mail.</p> : <form className="employee-portal-admin-form" onSubmit={event => { event.preventDefault(); mutation.mutate({ email }); }}><label>Werkmail<input required type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} /></label><button className="employee-portal-primary" type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Verwerken…" : "Resetlink aanvragen"}</button></form>}<p className="employee-portal-note"><Link href="/medewerkers">Terug naar inloggen</Link></p></section>;
}

function PasswordResetAccept() {
  const token = typeof window === "undefined" ? "" : window.location.pathname.split("/").pop() ?? "";
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const mutation = trpc.auth.resetEmployeePassword.useMutation({ onSuccess: () => setDone(true), onError: error => setNotice(error.message) });
  return <section className="employee-portal-card"><div className="employee-portal-icon" aria-hidden="true"><LockKeyhole size={24} /></div><p className="employee-portal-eyebrow">Account herstellen</p><h1>Nieuw wachtwoord instellen</h1>{done ? <><p className="employee-portal-admin-notice" role="status">Uw wachtwoord is gewijzigd. U bent opnieuw ingelogd.</p><Link className="employee-portal-primary" href="/medewerkers">Naar het medewerkersportaal</Link></> : <><p>Kies een nieuw wachtwoord van minimaal 12 tekens. De resetlink is eenmalig en één uur geldig.</p>{notice && <p className="employee-portal-admin-notice" role="alert">{notice}</p>}<form className="employee-portal-admin-form" onSubmit={event => { event.preventDefault(); if (password !== confirmation) { setNotice("De wachtwoorden komen niet overeen."); return; } mutation.mutate({ token, password }); }}><label>Nieuw wachtwoord<input required minLength={12} type="password" autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} /></label><label>Wachtwoord herhalen<input required minLength={12} type="password" autoComplete="new-password" value={confirmation} onChange={event => setConfirmation(event.target.value)} /></label><button className="employee-portal-primary" type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Opslaan…" : "Wachtwoord wijzigen"}</button></form></>}</section>;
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
  outlook: "https://outlook.office.com/mail/",
  shiftbase: "https://app.shiftbase.com/",
  zilliz: "https://zilliz.app/zilliz/",
  word: "https://www.microsoft365.com/launch/word",
  teams: "https://teams.microsoft.com/",
  telexmelden: "https://www.politie.nl/aangifte-of-melding-doen/vermissingenportaal",
} as const;

type MockAgendaItem = { dateKey: string; time: string; title: string };

const agendaDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

function MockAgenda() {
  const today = new Date();
  const todayKey = agendaDateKey(today);
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const datesRef = useRef<HTMLDivElement>(null);
  const [dates] = useState(() => Array.from({ length: 21 }, (_, index) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - 3 + index);
    return date;
  }));
  const todayIndex = dates.findIndex(date => agendaDateKey(date) === todayKey);
  useEffect(() => {
    const track = datesRef.current;
    if (track && todayIndex >= 0) track.scrollLeft = todayIndex * track.clientWidth;
  }, [todayIndex]);
  const mockItems: MockAgendaItem[] = [
    { dateKey: agendaDateKey(new Date(today.getFullYear(), today.getMonth(), today.getDate())), time: "09:00", title: "Teamoverleg" },
    { dateKey: agendaDateKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)), time: "13:30", title: "Werkbegeleiding" },
    { dateKey: agendaDateKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3)), time: "10:00", title: "Evaluatiemoment" },
  ];
  const selectedItems = mockItems.filter(item => item.dateKey === selectedDate);
  const selectedIndex = Math.max(0, dates.findIndex(date => agendaDateKey(date) === selectedDate));
  const selectDate = (dateKey: string, index: number) => {
    setSelectedDate(dateKey);
    const track = datesRef.current;
    if (track) track.scrollTo({ left: index * track.clientWidth, behavior: "smooth" });
  };
  const handleDateScroll = () => {
    const track = datesRef.current;
    if (!track || !track.clientWidth) return;
    const index = Math.round(track.scrollLeft / track.clientWidth);
    const date = dates[index];
    if (date) setSelectedDate(agendaDateKey(date));
  };
  const moveDate = (offset: number) => {
    const nextIndex = Math.min(dates.length - 1, Math.max(0, selectedIndex + offset));
    const date = dates[nextIndex];
    if (date) selectDate(agendaDateKey(date), nextIndex);
  };

  return (
    <section className="employee-portal-agenda" aria-labelledby="agenda-title">
      <div className="employee-portal-agenda-heading">
        <div>
          <p className="employee-portal-eyebrow">Tijdelijke demo</p>
          <h2 id="agenda-title">Mijn afspraken</h2>
        </div>
        <CalendarDays size={19} aria-hidden="true" />
      </div>
      <p className="employee-portal-agenda-note">Outlook Calendar wordt later veilig gekoppeld.</p>
      <div className="employee-portal-agenda-navigation">
        <button className="employee-portal-agenda-arrow" type="button" aria-label="Vorige dag" disabled={selectedIndex === 0} onClick={() => moveDate(-1)}>
          <ChevronLeft size={17} aria-hidden="true" />
        </button>
        <div className="employee-portal-agenda-dates" ref={datesRef} role="list" aria-label="Demo-datums" onScroll={handleDateScroll}>
          {dates.map((date, index) => {
          const dateKey = agendaDateKey(date);
          const isToday = dateKey === todayKey;
          const isSelected = dateKey === selectedDate;
          const hasItems = mockItems.some(item => item.dateKey === dateKey);
            return (
              <button
                className={`employee-portal-agenda-date${isSelected ? " is-selected" : ""}${isToday ? " is-today" : ""}`}
                type="button"
                role="listitem"
                key={dateKey}
                aria-pressed={isSelected}
                onClick={() => selectDate(dateKey, index)}
              >
                <span>{date.toLocaleDateString("nl-NL", { weekday: "short" })}</span>
                <strong>{date.getDate()}</strong>
                <small>{date.toLocaleDateString("nl-NL", { month: "short" })}</small>
                {hasItems && <i aria-label="Heeft demo-afspraak" />}
              </button>
            );
          })}
        </div>
        <button className="employee-portal-agenda-arrow" type="button" aria-label="Volgende dag" disabled={selectedIndex === dates.length - 1} onClick={() => moveDate(1)}>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
      </div>
      <p className="employee-portal-agenda-position" aria-live="polite">Dag {selectedIndex + 1} van {dates.length}</p>
      <div className="employee-portal-agenda-details" aria-live="polite">
        {selectedItems.length ? selectedItems.map(item => (
          <div className="employee-portal-agenda-item" key={`${item.dateKey}-${item.time}`}>
            <time>{item.time}</time>
            <strong>{item.title}</strong>
          </div>
        )) : <p>Geen afspraken gepland</p>}
      </div>
    </section>
  );
}

function trainingExpiryStatus(validUntil: Date | string | null | undefined) {
  if (!validUntil) return "valid" as const;
  const days = (new Date(validUntil).getTime() - Date.now()) / 86_400_000;
  return days < 0 ? "expired" as const : days <= 30 ? "expiring" as const : "valid" as const;
}

function fileToBase64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",", 2)[1] || "");
    reader.onerror = () => reject(reader.error || new Error("Bestand kon niet worden gelezen"));
    reader.readAsDataURL(file);
  });
}

function SecuritySettingsPanel() {
  const securityQuery = trpc.portal.admin.securityStatus.useQuery();
  const accessQuery = trpc.portal.admin.access.useQuery();
  const auditQuery = trpc.portal.admin.auditLog.useQuery({ limit: 100 });
  const accessMutation = trpc.portal.admin.setAccess.useMutation({
    onSuccess: () => { void accessQuery.refetch(); void auditQuery.refetch(); },
  });
  const [error, setError] = useState<string | null>(null);
  const [selectedAccessUserId, setSelectedAccessUserId] = useState<number | null>(null);
  const selectedAccess = accessQuery.data?.find(account => account.userId === selectedAccessUserId) ?? accessQuery.data?.[0];

  return <div className="employee-portal-settings">
    <div className="employee-portal-settings-grid">
      <section className="employee-portal-settings-card"><div className="employee-portal-settings-card-heading"><div><p className="employee-portal-eyebrow">Autorisatie</p><h4>Rollen en rechten</h4></div><UsersRound size={22} /></div><div className="employee-portal-role"><strong>Medewerker</strong><span>Eigen toegestane portaalgegevens lezen.</span></div><div className="employee-portal-role"><strong>Portal admin</strong><span>Beheer van toegang en interne inhoud.</span></div></section>
    <section className="employee-portal-settings-card"><div className="employee-portal-settings-card-heading"><div><p className="employee-portal-eyebrow">Toegang beheren</p><h4>Accounttoegang intrekken</h4></div><LockKeyhole size={22} /></div><p className="employee-portal-settings-intro">Intrekken zet de account server-side op geblokkeerd. De hoofdbeheerder kan de eigen actieve toegang niet intrekken.</p>{error && <p className="employee-portal-admin-notice">{error}</p>}{accessQuery.data?.length ? <><label className="employee-portal-access-select-label">Medewerker<select className="employee-portal-access-select" value={selectedAccess?.userId ?? ""} onChange={event => setSelectedAccessUserId(Number(event.target.value))}><option value="" disabled>Kies een medewerker</option>{accessQuery.data.map(account => <option key={account.userId} value={account.userId}>{account.name || `Account ${account.userId}`} — {account.status || "geen toegang"}</option>)}</select></label>{selectedAccess && <div className="employee-portal-access-item"><div><strong>{selectedAccess.name || `Account ${selectedAccess.userId}`}</strong><small>{selectedAccess.role || "geen rol"}</small></div><div className="employee-portal-admin-row-actions"><span className={`employee-portal-access-status is-${selectedAccess.status || "none"}`}>{selectedAccess.status || "geen toegang"}</span>{selectedAccess.status === "active" && <button className="employee-portal-admin-action employee-portal-admin-action-danger" type="button" onClick={() => { setError(null); accessMutation.mutate({ userId: selectedAccess.userId, status: "suspended", role: selectedAccess.role || "employee" }, { onError: e => setError(e.message) }); }}>Toegang intrekken</button>}</div></div>}</> : <p className="employee-portal-empty">Er zijn nog geen gekoppelde Manus-medewerkersaccounts.</p>}</section>
    </div>
      <section className="employee-portal-settings-card employee-portal-settings-card-wide"><div className="employee-portal-settings-card-heading"><div><p className="employee-portal-eyebrow">Controle</p><h4>Beveiligingsstatus</h4></div><ShieldCheck size={22} /></div><div className="employee-portal-security-list">{securityQuery.data?.checks.map(check => <div className="employee-portal-security-item" key={check.key}><span className="employee-portal-status-dot" aria-hidden="true" /><div><strong>{check.label}</strong><small>{check.detail}</small></div><em>Actief</em></div>)}</div>{securityQuery.data && <p className="employee-portal-settings-meta">Laatst gecontroleerd: {new Date(securityQuery.data.checkedAt).toLocaleString("nl-NL")}</p>}</section>
    <section className="employee-portal-settings-card"><div className="employee-portal-settings-card-heading"><div><p className="employee-portal-eyebrow">Controleerbaar beheer</p><h4>Recent beheerlogboek</h4></div><ClipboardList size={22} /></div>{auditQuery.data?.length ? <div className="employee-portal-audit-list">{auditQuery.data.map(entry => <div className="employee-portal-audit-item" key={entry.id}><div><strong>{entry.action}</strong><small>{entry.detail || "Beheeractie"} · {entry.actorName || entry.actorEmail || "Beheerder"}</small></div><time dateTime={new Date(entry.createdAt).toISOString()}>{new Date(entry.createdAt).toLocaleString("nl-NL")}</time></div>)}</div> : <p className="employee-portal-empty">Er zijn nog geen beheeracties vastgelegd.</p>}</section>
  </div>;
}

/* Bestaande veilige lege toestanden en beheeracties blijven onderdeel van het portaal: Er zijn nog geen registraties voor deze categorie. Downloadlink. Geen documenten gevonden met deze zoekopdracht of categorie. Protocollen, formulieren en werkinstructies. Medicatieprotocollen en afspraken. Scholing, certificaten en BHV. Nieuws en interne communicatie. Belangrijke interne telefoonnummers. /medewerkers/onderdelen/contacten changeDocumentStatus window.confirm Het blijft als gearchiveerd record bewaard documentStatusMutation.isPending Interne inhoud beheren trainingStatusMutation contactStatusMutation archiveTraining archiveContact confirmArchive("mededeling" confirmArchive("contact" confirmArchive("opleiding" */
function AdminPanel() {
  const utils = trpc.useUtils();
  const adminQuery = trpc.portal.admin.overview.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const accessQuery = trpc.portal.admin.access.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const staffQuery = trpc.portal.admin.staff.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const trainingRecordsQuery = trpc.portal.admin.trainingRecords.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const refresh = () => { void adminQuery.refetch(); void accessQuery.refetch(); void staffQuery.refetch(); void trainingRecordsQuery.refetch(); void utils.portal.content.invalidate(); void utils.portal.documents.invalidate(); void utils.portal.trainingRecords.invalidate(); };
  const announcementMutation = trpc.portal.admin.createAnnouncement.useMutation({ onSuccess: refresh });
  const contactMutation = trpc.portal.admin.createContact.useMutation({ onSuccess: refresh });
  const trainingMutation = trpc.portal.admin.createTraining.useMutation({ onSuccess: refresh });
  const uploadMutation = trpc.portal.admin.uploadDocument.useMutation({ onSuccess: refresh });
  const trainingRecordMutation = trpc.portal.admin.saveTrainingRecord.useMutation({ onSuccess: refresh });
  const trainingRecordDeleteMutation = trpc.portal.admin.deleteTrainingRecord.useMutation({ onSuccess: refresh });
  const announcementStatusMutation = trpc.portal.admin.updateAnnouncement.useMutation({ onSuccess: refresh });
  const documentStatusMutation = trpc.portal.admin.updateDocument.useMutation({ onSuccess: refresh });
  const documentDeleteMutation = trpc.portal.admin.deleteDocument.useMutation({ onSuccess: refresh });
  const accessMutation = trpc.portal.admin.setAccess.useMutation({ onSuccess: refresh });
  const staffMutation = trpc.portal.admin.upsertStaff.useMutation({ onSuccess: refresh });
  const inviteMutation = trpc.portal.admin.createEmployeeInvitation.useMutation({ onSuccess: refresh });
  const [activeSection, setActiveSection] = useState<"dashboard" | "staff" | "training" | "documents" | "announcements" | "settings">("dashboard");
  const [announcement, setAnnouncement] = useState({ title: "", body: "", publish: false });
  const [contact, setContact] = useState({ name: "", role: "", phone: "", email: "", publish: false });
  const [training, setTraining] = useState({ title: "", category: "", description: "", publish: false });
  const [document, setDocument] = useState({ title: "", category: "", version: "", publish: true, file: null as File | null });
  const [trainingRecord, setTrainingRecord] = useState({ id: undefined as number | undefined, staffId: "", category: "BHV" as (typeof PORTAL_TRAINING_CATEGORIES)[number], title: "", provider: "", achievedAt: "", validUntil: "" });
  const [trainingFile, setTrainingFile] = useState<File | null>(null);
  const [staff, setStaff] = useState({ userId: "", firstName: "", lastName: "", businessEmail: "", jobTitle: "", workLocation: "", accountIdentifier: "", status: "active" as "active" | "inactive" });
  const [invite, setInvite] = useState({ firstName: "", lastName: "", email: "", jobTitle: "", workLocation: "" });
  const [notice, setNotice] = useState("");
  const failSafe = (error: unknown) => setNotice(error instanceof Error ? error.message : "Opslaan is niet gelukt.");
  const submitAnnouncement = (event: React.FormEvent) => { event.preventDefault(); setNotice(""); announcementMutation.mutate({ title: announcement.title, body: announcement.body, status: announcement.publish ? "published" : "draft" }, { onError: failSafe, onSuccess: () => setAnnouncement({ title: "", body: "", publish: false }) }); };
  const submitContact = (event: React.FormEvent) => { event.preventDefault(); setNotice(""); contactMutation.mutate({ name: contact.name, role: contact.role, phone: contact.phone || undefined, email: contact.email || undefined, visibility: contact.publish ? "visible" : "hidden" }, { onError: failSafe, onSuccess: () => setContact({ name: "", role: "", phone: "", email: "", publish: false }) }); };
  const submitTraining = (event: React.FormEvent) => { event.preventDefault(); setNotice(""); trainingMutation.mutate({ title: training.title, category: training.category, description: training.description || undefined, status: training.publish ? "published" : "draft" }, { onError: failSafe, onSuccess: () => setTraining({ title: "", category: "", description: "", publish: false }) }); };
  const submitStaff = (event: React.FormEvent) => { event.preventDefault(); const userId = Number(staff.userId); if (!Number.isInteger(userId) || userId < 1) { setNotice("Kies een bestaand account. De medewerker moet eerst één keer inloggen."); return; } staffMutation.mutate({ ...staff, userId, accountIdentifier: staff.accountIdentifier || undefined }, { onError: failSafe, onSuccess: () => setStaff({ userId: "", firstName: "", lastName: "", businessEmail: "", jobTitle: "", workLocation: "", accountIdentifier: "", status: "active" }) }); };
  const submitInvite = (event: React.FormEvent) => { event.preventDefault(); setNotice(""); inviteMutation.mutate(invite, { onError: failSafe, onSuccess: () => { setInvite({ firstName: "", lastName: "", email: "", jobTitle: "", workLocation: "" }); setNotice("Uitnodiging verzonden. De medewerker kan zelf een wachtwoord instellen."); } }); };
  const submitTrainingRecord = async (event: React.FormEvent) => { event.preventDefault(); if (!trainingRecord.staffId || !trainingRecord.achievedAt) { setNotice("Kies een medewerker en vul de datum in."); return; } try { const dataBase64 = trainingFile ? await fileToBase64(trainingFile) : undefined; trainingRecordMutation.mutate({ id: trainingRecord.id, staffId: Number(trainingRecord.staffId), category: trainingRecord.category, title: trainingRecord.title, provider: trainingRecord.provider || undefined, achievedAt: new Date(trainingRecord.achievedAt), validUntil: trainingRecord.validUntil ? new Date(trainingRecord.validUntil) : undefined, originalFileName: trainingFile?.name, mimeType: trainingFile?.type as "application/pdf" | "image/jpeg" | "image/png" | "image/webp" | undefined, dataBase64 }, { onError: failSafe, onSuccess: () => { setTrainingRecord({ id: undefined, staffId: "", category: "BHV", title: "", provider: "", achievedAt: "", validUntil: "" }); setTrainingFile(null); } }); } catch (error) { failSafe(error); } };
  const submitDocument = async (event: React.FormEvent) => { event.preventDefault(); if (!document.file) { setNotice("Kies eerst een document."); return; } const dataBase64 = await fileToBase64(document.file); uploadMutation.mutate({ title: document.title, category: document.category as (typeof PORTAL_DOCUMENT_CATEGORIES)[number], version: document.version || undefined, originalFileName: document.file.name, mimeType: document.file.type as "application/pdf", dataBase64, status: document.publish ? "published" : "draft" }, { onError: failSafe, onSuccess: () => setDocument({ title: "", category: "", version: "", publish: true, file: null }) }); };
  const archive = (message: string, action: () => void) => { if (window.confirm(`Wilt u deze ${message} archiveren?`)) action(); };
  const removeDocument = (action: () => void) => { if (window.confirm("Wilt u dit document definitief verwijderen?")) action(); };
  const activeStaff = staffQuery.data?.filter(item => item.status === "active").length ?? 0;
  const expiring = trainingRecordsQuery.data?.filter(({ record }) => trainingExpiryStatus(record.validUntil) !== "valid").length ?? 0;
  const staffAccountHint = accessQuery.error ? "Accounts konden niet worden geladen. Vernieuw de pagina en probeer het opnieuw." : "Nieuwe medewerkers ontvangen een eenmalige uitnodiging en stellen zelf hun wachtwoord in.";
  const documentSection = getPortalDocumentSection(document.category, document.title);
  const documentSectionLabel = documentSection === "medicatie" ? "Medicatie" : documentSection === "opleidingen" ? "Opleidingen" : "Documenten";
  const nav = [{ id: "dashboard", label: "Dashboard", icon: Settings }, { id: "staff", label: "Medewerkers beheren", icon: UsersRound }, { id: "training", label: "Opleidingen en certificaten", icon: GraduationCap }, { id: "documents", label: "Documenten beheren", icon: FolderLock }, { id: "announcements", label: "Mededelingen beheren", icon: Megaphone }, { id: "settings", label: "Instellingen en toegang", icon: ShieldCheck }] as const;
  const trainingRows = trainingRecordsQuery.data?.map(({ record, firstName, lastName }) => { const status = trainingExpiryStatus(record.validUntil); return <article className="employee-portal-admin-row" key={record.id}><span><strong>{firstName} {lastName} · {record.title}</strong><small>{record.category} · {status === "expired" ? "Verlopen" : status === "expiring" ? "Verloopt binnen 30 dagen" : "Geldig"}</small></span><span className="employee-portal-admin-row-actions">{record.hasCertificate && <a className="employee-portal-admin-action" href="#bewijsstuk">Bewijsstuk</a>}<button type="button" className="employee-portal-admin-action" onClick={() => setTrainingRecord({ id: record.id, staffId: String(record.staffId), category: record.category as (typeof PORTAL_TRAINING_CATEGORIES)[number], title: record.title, provider: record.provider || "", achievedAt: new Date(record.achievedAt).toISOString().slice(0, 10), validUntil: record.validUntil ? new Date(record.validUntil).toISOString().slice(0, 10) : "" })}>Wijzigen</button><button type="button" className="employee-portal-admin-action employee-portal-admin-action-danger" onClick={() => archive("registratie", () => trainingRecordDeleteMutation.mutate({ id: record.id }, { onError: failSafe }))}>Verwijderen</button></span></article>; });
  return <section className="employee-portal-admin" aria-labelledby="admin-title"><div className="employee-portal-module-heading"><span className="employee-portal-module-icon" aria-hidden="true"><Settings size={20} /></span><div><p className="employee-portal-eyebrow">Alleen portaalbeheerders</p><h2 id="admin-title">Portaalbeheer</h2></div></div><p className="employee-portal-module-intro">Een centraal overzicht voor medewerkers, opleidingen, documenten, mededelingen en toegangsbeheer.</p><p className="employee-portal-admin-summary">Het portaal gebruikt eigen uitnodigingen met een eenmalige link en wachtwoordinstelling.</p>{notice && <p className="employee-portal-admin-notice" role="alert">{notice}</p>}<div className="employee-portal-admin-layout"><nav className="employee-portal-admin-sidebar" aria-label="Portaalbeheer navigatie"><p className="employee-portal-admin-sidebar-title">Beheeronderdelen</p>{nav.map(({ id, label, icon: Icon }) => <button type="button" className={activeSection === id ? "is-active" : ""} key={id} onClick={() => setActiveSection(id)}><Icon size={18} aria-hidden="true" /><span>{label}</span></button>)}</nav><div className="employee-portal-admin-content">{activeSection === "dashboard" && <section className="employee-portal-admin-dashboard"><div className="employee-portal-admin-section-heading"><div><p className="employee-portal-eyebrow">Startpunt voor beheer</p><h3>Welkom bij Portaalbeheer</h3><p className="employee-portal-admin-summary">Kies links een onderdeel of controleer de actuele status.</p></div><CalendarDays size={26} aria-hidden="true" /></div><div className="employee-portal-admin-stats"><article><UsersRound size={19} /><strong>{staffQuery.data?.length ?? 0}</strong><span>Medewerkers</span><small>Geregistreerd in het portaal</small></article><article><ShieldCheck size={19} /><strong>{activeStaff}</strong><span>Actieve accounts</span><small>Toegang actief</small></article><article><LockKeyhole size={19} /><strong>{(staffQuery.data?.length ?? 0) - activeStaff}</strong><span>Inactieve accounts</span><small>Geen actieve toegang</small></article><article><GraduationCap size={19} /><strong>{trainingRecordsQuery.data?.length ?? 0}</strong><span>Opleidingen en certificaten</span><small>{expiring} verlopen of bijna verlopen</small></article></div></section>}{activeSection === "staff" && <section className="employee-portal-admin-section employee-portal-admin-staff-section"><div className="employee-portal-admin-section-heading"><div><p className="employee-portal-eyebrow">Accounts en register</p><h3>Medewerkers beheren</h3></div><UsersRound size={26} /></div><div className="employee-portal-admin-section-grid"><form className="employee-portal-admin-form" onSubmit={submitInvite}><h3>Nieuwe medewerker uitnodigen</h3><p className="employee-portal-admin-summary">De medewerker ontvangt via Resend een eenmalige link en stelt zelf een wachtwoord in.</p><label>Voornaam<input required value={invite.firstName} onChange={e => setInvite({ ...invite, firstName: e.target.value })} /></label><label>Achternaam<input required value={invite.lastName} onChange={e => setInvite({ ...invite, lastName: e.target.value })} /></label><label>Werkmail<input required type="email" value={invite.email} onChange={e => setInvite({ ...invite, email: e.target.value })} /></label><label>Functie<input required value={invite.jobTitle} onChange={e => setInvite({ ...invite, jobTitle: e.target.value })} /></label><label>Werklocatie<input required value={invite.workLocation} onChange={e => setInvite({ ...invite, workLocation: e.target.value })} /></label><button className="employee-portal-primary" type="submit" disabled={inviteMutation.isPending}>{inviteMutation.isPending ? "Verzenden…" : "Uitnodiging verzenden"}</button></form><form className="employee-portal-admin-form" onSubmit={submitStaff}><h3>Medewerkerprofiel wijzigen</h3><label>Bestaand account<select required value={staff.userId} onChange={e => { const selected = accessQuery.data?.find(a => String(a.userId) === e.target.value); setStaff({ ...staff, userId: e.target.value, businessEmail: selected?.email || staff.businessEmail }); }}><option value="">Kies een account</option>{accessQuery.data?.map(a => <option value={a.userId} key={a.userId}>{a.name || a.email || `Account ${a.userId}`}</option>)}</select></label><p className="employee-portal-admin-summary">{staffAccountHint}</p><label>Voornaam<input required value={staff.firstName} onChange={e => setStaff({ ...staff, firstName: e.target.value })} /></label><label>Achternaam<input required value={staff.lastName} onChange={e => setStaff({ ...staff, lastName: e.target.value })} /></label><label>Zakelijk e-mailadres<input required type="email" value={staff.businessEmail} onChange={e => setStaff({ ...staff, businessEmail: e.target.value })} /></label><label>Functie<input required value={staff.jobTitle} onChange={e => setStaff({ ...staff, jobTitle: e.target.value })} /></label><label>Werklocatie<input required value={staff.workLocation} onChange={e => setStaff({ ...staff, workLocation: e.target.value })} /></label><label>Status<select value={staff.status} onChange={e => setStaff({ ...staff, status: e.target.value as "active" | "inactive" })}><option value="active">Actief</option><option value="inactive">Inactief</option></select></label><button className="employee-portal-primary" type="submit">Opslaan</button></form><div className="employee-portal-admin-lists"><div><h3>Accounttoegang</h3>{accessQuery.data?.map(a => <div className="employee-portal-admin-row" key={a.userId}><span><strong>{a.name || "Naamloos account"}</strong><small>{a.email || "Geen e-mail"}</small></span><select value={a.status ?? "pending"} onChange={e => accessMutation.mutate({ userId: a.userId, status: e.target.value as "pending" | "active" | "suspended", role: a.role ?? "employee" })}><option value="pending">In afwachting</option><option value="active">Actief</option><option value="suspended">Geblokkeerd</option></select></div>)}</div></div></div></section>}{activeSection === "training" && <section className="employee-portal-admin-section"><div className="employee-portal-admin-section-heading"><div><p className="employee-portal-eyebrow">Leren en certificeren</p><h3>Opleidingen en certificaten</h3></div><GraduationCap size={26} /></div><div className="employee-portal-admin-section-grid"><form className="employee-portal-admin-form" onSubmit={submitTrainingRecord}><h3>Registratie per medewerker</h3><label>Categorie<select required value={trainingRecord.category} onChange={e => setTrainingRecord({ ...trainingRecord, category: e.target.value as (typeof PORTAL_TRAINING_CATEGORIES)[number] })}>{PORTAL_TRAINING_CATEGORIES.map(category => <option value={category} key={category}>{category}</option>)}</select></label><label>Medewerker<select required value={trainingRecord.staffId} onChange={e => setTrainingRecord({ ...trainingRecord, staffId: e.target.value })}><option value="">Kies een medewerker</option>{staffQuery.data?.filter(s => s.status === "active").map(s => <option value={s.id} key={s.id}>{s.firstName} {s.lastName}</option>)}</select></label><label>Naam opleiding of certificaat<input required value={trainingRecord.title} onChange={e => setTrainingRecord({ ...trainingRecord, title: e.target.value })} /></label><label>Opleidingsinstelling<input value={trainingRecord.provider} onChange={e => setTrainingRecord({ ...trainingRecord, provider: e.target.value })} /></label><label>Datum behaald<input required type="date" value={trainingRecord.achievedAt} onChange={e => setTrainingRecord({ ...trainingRecord, achievedAt: e.target.value })} /></label><label>Geldig tot<input type="date" value={trainingRecord.validUntil} onChange={e => setTrainingRecord({ ...trainingRecord, validUntil: e.target.value })} /></label><label>Bewijsstuk<input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={e => setTrainingFile(e.target.files?.[0] || null)} /></label><button className="employee-portal-primary" type="submit">Opslaan</button></form><div className="employee-portal-admin-lists"><div><h3>Registraties per medewerker</h3>{trainingRows?.length ? trainingRows : <p className="employee-portal-empty">Er zijn nog geen medewerkerregistraties.</p>}</div></div></div><form className="employee-portal-admin-form" onSubmit={submitTraining}><h3>Algemene opleiding publiceren</h3><label>Titel<input required value={training.title} onChange={e => setTraining({ ...training, title: e.target.value })} /></label><label>Categorie<input required value={training.category} onChange={e => setTraining({ ...training, category: e.target.value })} /></label><label>Toelichting<textarea value={training.description} onChange={e => setTraining({ ...training, description: e.target.value })} /></label><button className="employee-portal-primary" type="submit">Opslaan</button></form></section>}{activeSection === "documents" && <section className="employee-portal-admin-section"><div className="employee-portal-admin-section-heading"><div><p className="employee-portal-eyebrow">Beveiligde bibliotheek</p><h3>Documenten beheren</h3></div><FolderLock size={26} /></div><div className="employee-portal-admin-section-grid"><form className="employee-portal-admin-form" onSubmit={submitDocument}><h3>Document uploaden</h3><label>Titel<input required value={document.title} onChange={e => setDocument({ ...document, title: e.target.value })} /></label><label>Categorie<select required value={document.category} onChange={e => setDocument({ ...document, category: e.target.value })}><option value="">Kies categorie</option>{PORTAL_DOCUMENT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></label><p className="employee-portal-admin-summary">Na publicatie verschijnt dit document automatisch in de tegel <strong>{documentSectionLabel}</strong>. Medicatie gaat naar Medicatie; een titel met opleiding of scholing binnen Personeelsinformatie gaat naar Opleidingen.</p><label>Versie<input value={document.version} onChange={e => setDocument({ ...document, version: e.target.value })} /></label><label className="employee-portal-checkbox"><input type="checkbox" checked={document.publish} onChange={e => setDocument({ ...document, publish: e.target.checked })} /> Direct publiceren voor bevoegde medewerkers</label><label>Bestand<input required type="file" onChange={e => setDocument({ ...document, file: e.target.files?.[0] || null })} /></label><button className="employee-portal-primary" type="submit">Uploaden</button></form><div className="employee-portal-admin-lists"><div><h3>Documentstatus</h3>{adminQuery.data?.documents.map(item => <div className="employee-portal-admin-row" key={item.id}><span><strong>{item.title}</strong><small>{item.category} · {item.status}</small></span>{item.status !== "archived" && <><button type="button" className="employee-portal-admin-action" onClick={() => documentStatusMutation.mutate({ id: item.id, status: "published" }, { onError: failSafe })}>Publiceren</button><button type="button" className="employee-portal-admin-action employee-portal-admin-action-danger" onClick={() => removeDocument(() => documentDeleteMutation.mutate({ id: item.id }, { onError: failSafe }))}>Verwijderen</button></>}</div>)}</div></div></div></section>}{activeSection === "announcements" && <section className="employee-portal-admin-section"><div className="employee-portal-admin-section-heading"><div><p className="employee-portal-eyebrow">Interne communicatie</p><h3>Mededelingen beheren</h3></div><Megaphone size={26} /></div><div className="employee-portal-admin-section-grid"><form className="employee-portal-admin-form" onSubmit={submitAnnouncement}><h3>Nieuwe mededeling</h3><label>Titel<input required value={announcement.title} onChange={e => setAnnouncement({ ...announcement, title: e.target.value })} /></label><label>Tekst<textarea required value={announcement.body} onChange={e => setAnnouncement({ ...announcement, body: e.target.value })} /></label><button className="employee-portal-primary" type="submit">Opslaan</button></form><form className="employee-portal-admin-form" onSubmit={submitContact}><h3>Intern contact</h3><label>Naam<input required value={contact.name} onChange={e => setContact({ ...contact, name: e.target.value })} /></label><label>Functie<input required value={contact.role} onChange={e => setContact({ ...contact, role: e.target.value })} /></label><label>Telefoon<input value={contact.phone} onChange={e => setContact({ ...contact, phone: e.target.value })} /></label><label>E-mail<input type="email" value={contact.email} onChange={e => setContact({ ...contact, email: e.target.value })} /></label><button className="employee-portal-primary" type="submit">Opslaan</button></form></div></section>}{activeSection === "settings" && <section className="employee-portal-admin-section"><div className="employee-portal-admin-section-heading"><div><p className="employee-portal-eyebrow">Beveiliging</p><h3>Instellingen en toegang</h3></div><ShieldCheck size={26} /><p className="employee-portal-admin-summary">Alleen bevoegde portaalbeheerders kunnen deze functies server-side aanroepen.</p></div><SecuritySettingsPanel /></section>}</div></div></section>;
}
function PortalShell({ logout, isAdmin }: { logout: () => Promise<void>; isAdmin: boolean }) {
  const [location] = useLocation();
  const portalPart = location.match(/^\/medewerkers\/onderdelen\/(documenten|medicatie|opleidingen|mededelingen|contacten)$/)?.[1] ?? "overview";
  const loadsContent = portalPart === "mededelingen" || portalPart === "contacten" || portalPart === "opleidingen";
  const contentQuery = trpc.portal.content.useQuery(undefined, {
    enabled: loadsContent,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const content = contentQuery.data;
  const partTitles: Record<string, string> = {
    documenten: "Documenten",
    medicatie: "Medicatie",
    opleidingen: "Opleidingen en certificaten",
    mededelingen: "Mededelingen",
    contacten: "Interne contacten",
  };
  const documentLibrary = portalPart === "documenten" ? <DocumentsLibrary
    section="documenten"
    allowedCategories={["Protocollen", "Werkinstructies", "Veiligheid en BHV", "Formulieren", "Personeelsinformatie", "Kwaliteit en HKZ"]}
  /> : portalPart === "medicatie" ? <DocumentsLibrary
    section="medicatie"
    title="Medicatieprotocollen en afspraken"
    eyebrow="Beveiligde medicatiebibliotheek"
    intro="Medicatiebeleid en werkinstructies voor bevoegde medewerkers. Cliëntgebonden formulieren en registraties staan hier niet tussen."
    allowedCategories={["Medicatie"]}
  /> : portalPart === "opleidingen" ? <DocumentsLibrary
    section="opleidingen"
    title="Opleidings- en scholingsbeleid"
    eyebrow="Leren en ontwikkelen"
    intro="Algemene informatie over scholing en opleiding voor medewerkers. Individuele certificaten en bewijsstukken blijven gekoppeld aan de eigen medewerker."
    allowedCategories={["Personeelsinformatie"]}
    categoryLabels={{ Personeelsinformatie: "Opleidingen" }}
    titleKeywords={["opleiding", "scholing"]}
  /> : null;
  const documentLibraryView = documentLibrary ? <Suspense fallback={<p className="employee-portal-empty" role="status">Documenten worden geladen…</p>}>{documentLibrary}</Suspense> : null;
  return (
    <div className="employee-portal-shell" data-portal-part={portalPart}>
      <div className="employee-portal-shell-heading">
        <div>
          <p className="employee-portal-eyebrow">Beveiligde werkplek</p>
          <h1>Welkom in het medewerkersportaal</h1>
          <p className="employee-portal-intro">
            Vanuit één rustige plek naar de systemen en interne informatie die u
            voor uw werk nodig heeft.
          </p>
        </div>
        <div className="employee-portal-heading-side">
          <div className="employee-portal-status" role="status">
            <span className="employee-portal-status-dot" aria-hidden="true" />
            Toegang bevestigd
          </div>
          <MockAgenda />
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

      {portalPart !== "overview" && (
        <div className="employee-portal-detail-heading">
          <Link href="/medewerkers" className="employee-portal-back-link">← Terug naar overzicht</Link>
          <p className="employee-portal-eyebrow">Medewerkersportaal</p>
          <h2>{partTitles[portalPart]}</h2>
        </div>
      )}

      <section className="employee-portal-quick-links" aria-labelledby="parts-title">
        <div className="employee-portal-section-heading">
          <div>
            <p className="employee-portal-eyebrow">Snel naar</p>
            <h2 id="parts-title">Uw portaalonderdelen</h2>
          </div>
          <span className="employee-portal-section-count">5 onderdelen</span>
        </div>
        <div className="employee-portal-quick-links-grid">
          <Link className="employee-portal-quick-link" href="/medewerkers/onderdelen/documenten">
            <span className="employee-portal-quick-link-icon" aria-hidden="true"><FolderLock size={22} /></span>
            <span><strong>Documenten</strong><small>Protocollen, formulieren en werkinstructies.</small></span>
            <ArrowRight className="employee-portal-quick-link-arrow" size={18} aria-hidden="true" />
          </Link>
          <Link className="employee-portal-quick-link" href="/medewerkers/onderdelen/medicatie">
            <span className="employee-portal-quick-link-icon" aria-hidden="true"><ClipboardList size={22} /></span>
            <span><strong>Medicatie</strong><small>Medicatieprotocollen en afspraken.</small></span>
            <ArrowRight className="employee-portal-quick-link-arrow" size={18} aria-hidden="true" />
          </Link>
          <Link className="employee-portal-quick-link" href="/medewerkers/onderdelen/opleidingen">
            <span className="employee-portal-quick-link-icon" aria-hidden="true"><GraduationCap size={22} /></span>
            <span><strong>Opleidingen</strong><small>Scholing, certificaten en BHV.</small></span>
            <ArrowRight className="employee-portal-quick-link-arrow" size={18} aria-hidden="true" />
          </Link>
          <Link className="employee-portal-quick-link" href="/medewerkers/onderdelen/mededelingen">
            <span className="employee-portal-quick-link-icon" aria-hidden="true"><Megaphone size={22} /></span>
            <span><strong>Mededelingen</strong><small>Nieuws en interne communicatie.</small></span>
            <ArrowRight className="employee-portal-quick-link-arrow" size={18} aria-hidden="true" />
          </Link>
          <Link className="employee-portal-quick-link" href="/medewerkers/onderdelen/contacten">
            <span className="employee-portal-quick-link-icon" aria-hidden="true"><Phone size={22} /></span>
            <span><strong>Interne contacten</strong><small>Belangrijke interne telefoonnummers.</small></span>
            <ArrowRight className="employee-portal-quick-link-arrow" size={18} aria-hidden="true" />
          </Link>
        </div>
        <div className="employee-portal-slider-dots" aria-label="Portaalonderdelen: swipe horizontaal voor meer onderdelen">
          <i className="is-active" /> <i /> <i />
        </div>
      </section>

      {documentLibraryView}

      <section className="employee-portal-overview" id="overzicht" aria-labelledby="overview-title">
        <div className="employee-portal-section-heading">
          <div>
            <p className="employee-portal-eyebrow">Uw werkmap</p>
            <h2 id="overview-title">Werkapps</h2>
          </div>
          <span className="employee-portal-section-count">6 directe koppelingen</span>
        </div>

        <div className="employee-portal-tile-grid" id="externe-systemen">
          <a className="employee-portal-tile employee-portal-tile-outlook" href={portalLinks.outlook} target="_blank" rel="noopener noreferrer">
            <span className="employee-portal-tile-icon employee-portal-tile-icon-logo">
              <img src="/images/portal/microsoft-outlook-logo.jpeg" alt="Microsoft Outlook-logo" />
            </span>
            <span className="employee-portal-tile-content"><strong>Microsoft Outlook</strong><span>E-mail en agenda</span></span>
            <ArrowUpRight className="employee-portal-tile-arrow" size={20} aria-hidden="true" />
          </a>
          <a className="employee-portal-tile employee-portal-tile-word" href={portalLinks.word} target="_blank" rel="noopener noreferrer">
            <span className="employee-portal-tile-icon employee-portal-tile-icon-logo">
              <img src="/images/portal/microsoft-word-logo.svg" alt="Microsoft Word-logo" />
            </span>
            <span className="employee-portal-tile-content"><strong>Microsoft Word</strong><span>Documenten maken en bewerken</span></span>
            <ArrowUpRight className="employee-portal-tile-arrow" size={20} aria-hidden="true" />
          </a>
          <a className="employee-portal-tile employee-portal-tile-teams" href={portalLinks.teams} target="_blank" rel="noopener noreferrer">
            <span className="employee-portal-tile-icon employee-portal-tile-icon-logo">
              <img src="/images/portal/microsoft-teams-logo.png" alt="Microsoft Teams-logo" />
            </span>
            <span className="employee-portal-tile-content"><strong>Microsoft Teams</strong><span>Overleggen en samenwerken</span></span>
            <ArrowUpRight className="employee-portal-tile-arrow" size={20} aria-hidden="true" />
          </a>
          <a
            className="employee-portal-tile employee-portal-tile-zilliz"
            href={portalLinks.zilliz}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="employee-portal-tile-icon employee-portal-tile-icon-logo">
              <img src="/images/portal/zilliz-logo.png" alt="ZilliZ-logo" />
            </span>
            <span className="employee-portal-tile-content">
              <strong>ZilliZ</strong>
              <span>Veilig naar het ZilliZ ECD</span>
            </span>
            <ArrowUpRight className="employee-portal-tile-arrow" size={20} aria-hidden="true" />
          </a>
          <a
            className="employee-portal-tile employee-portal-tile-shiftbase"
            href={portalLinks.shiftbase}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="employee-portal-tile-icon employee-portal-tile-icon-logo">
              <img src="/images/portal/shiftbase-logo.svg" alt="Shiftbase-logo" />
            </span>
            <span className="employee-portal-tile-content">
              <strong>Shiftbase</strong>
              <span>Rooster, uren en verlof</span>
            </span>
            <ArrowUpRight className="employee-portal-tile-arrow" size={20} aria-hidden="true" />
          </a>
          <a className="employee-portal-tile employee-portal-tile-telexmelden" href={portalLinks.telexmelden} target="_blank" rel="noopener noreferrer">
            <span className="employee-portal-tile-icon employee-portal-tile-icon-logo">
              <img src="/images/portal/telexmelden-politie-logo.png" alt="Politie-logo voor Telexmelden" />
            </span>
            <span className="employee-portal-tile-content"><strong>Telexmelden</strong><span>Vermissing melden via politie.nl</span></span>
            <ArrowUpRight className="employee-portal-tile-arrow" size={20} aria-hidden="true" />
          </a>
        </div>
        <div className="employee-portal-slider-dots" aria-label="Werkapps: swipe horizontaal voor meer apps">
          <i className="is-active" /> <i /> <i /> <i /> <i /> <i />
        </div>
      </section>

      {(portalPart === "mededelingen" || portalPart === "contacten" || portalPart === "opleidingen") && <div className="employee-portal-content-grid">
        {portalPart === "mededelingen" && <section id="mededelingen" className="employee-portal-module" aria-labelledby="announcements-title">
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
        </section>}

        {portalPart === "contacten" && <section id="contacten" className="employee-portal-module" aria-labelledby="contacts-title">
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
        </section>}

        {portalPart === "opleidingen" && <section id="opleidingen" className="employee-portal-module employee-portal-module-wide" aria-labelledby="training-title">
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
        </section>}
      </div>}

      {isAdmin && portalPart === "overview" && <AdminPanel />}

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

function InvitationAccept() {
  const utils = trpc.useUtils();
  const token = typeof window === "undefined" ? "" : window.location.pathname.split("/").pop() ?? "";
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const mutation = trpc.auth.acceptEmployeeInvitation.useMutation({ onSuccess: async () => { setNotice("Uw wachtwoord is ingesteld. U wordt ingelogd."); await utils.auth.me.invalidate(); }, onError: error => setNotice(error.message) });
  return <section className="employee-portal-card"><div className="employee-portal-icon" aria-hidden="true"><LockKeyhole size={24} /></div><p className="employee-portal-eyebrow">Uitnodiging medewerkersportaal</p><h1>Wachtwoord instellen</h1><p>Kies een persoonlijk wachtwoord van minimaal 12 tekens. Deze uitnodigingslink kan maar één keer worden gebruikt.</p>{notice && <p className="employee-portal-admin-notice" role="alert">{notice}</p>}<form className="employee-portal-admin-form" onSubmit={event => { event.preventDefault(); if (password !== confirmation) { setNotice("De wachtwoorden komen niet overeen."); return; } mutation.mutate({ token, password }); }}><label>Nieuw wachtwoord<input required minLength={12} type="password" autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} /></label><label>Wachtwoord herhalen<input required minLength={12} type="password" autoComplete="new-password" value={confirmation} onChange={event => setConfirmation(event.target.value)} /></label><button className="employee-portal-primary" type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Opslaan…" : "Wachtwoord instellen"}</button></form></section>;
}

function EmployeePortalClient() {
  if (typeof window !== "undefined" && window.location.pathname === "/medewerkers/wachtwoord-vergeten") return <PasswordResetRequest />;
  if (typeof window !== "undefined" && window.location.pathname.startsWith("/medewerkers/wachtwoord-reset/")) return <PasswordResetAccept />;
  if (typeof window !== "undefined" && window.location.pathname.startsWith("/medewerkers/uitnodiging/")) return <InvitationAccept />;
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

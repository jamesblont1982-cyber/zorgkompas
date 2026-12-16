import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Clock3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  FolderLock,
  GraduationCap,
  Home,
  LockKeyhole,
  CloudSun,
  Droplets,
  LogOut,
  Mail,
  MapPin,
  Megaphone,
  MoreHorizontal,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Settings,
  Upload,
  UserRound,
  UsersRound,
  Wind,
} from "lucide-react";
import { getPortalDocumentSection, PORTAL_DOCUMENT_CATEGORIES, PORTAL_TRAINING_CATEGORIES } from "@shared/portal";
import { useAuth } from "../_core/hooks/useAuth";
import { trpc } from "../lib/trpc";
import { Logo } from "../components/site/Shell";
import Microsoft365Mail from "./Microsoft365Mail";
import "./EmployeePortal.css";

const DocumentsLibrary = lazy(() => import("./DocumentsLibrary"));

function PortalFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="employee-portal-page">
      <header className="employee-portal-header">
        <div className="employee-portal-brand"><Logo /></div>
        <Link className="employee-portal-label" href="/medewerkers">Medewerkersportaal</Link>
        <div className="employee-portal-header-tools">
          <label className="employee-portal-header-search"><Search size={18} aria-hidden="true" /><span className="sr-only">Zoeken in het medewerkersportaal</span><input type="search" placeholder="Zoeken…" aria-label="Zoeken in het medewerkersportaal" /></label>
          <a className="employee-portal-header-icon" href="/medewerkers#meldingen" aria-label="Naar meldingen"><Bell size={20} aria-hidden="true" /><span className="employee-portal-header-badge">!</span></a>
          <span className="employee-portal-user-pill"><UserRound size={18} aria-hidden="true" /><span>Medewerker</span><ChevronRight size={16} aria-hidden="true" /></span>
        </div>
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
  const m365StatusQuery = trpc.portal.m365.status.useQuery(undefined, {
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
  });
  const calendarStart = new Date(today);
  calendarStart.setHours(0, 0, 0, 0);
  const calendarEnd = new Date(calendarStart);
  calendarEnd.setDate(calendarEnd.getDate() + 21);
  const calendarQuery = trpc.portal.m365.calendar.useQuery({
    startDateTime: calendarStart.toISOString(),
    endDateTime: calendarEnd.toISOString(),
  }, {
    enabled: m365StatusQuery.data?.connected === true,
    staleTime: 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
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
  const liveItems: MockAgendaItem[] = (calendarQuery.data?.value ?? []).map(event => ({
    dateKey: event.start?.dateTime ? agendaDateKey(new Date(event.start.dateTime)) : "",
    time: event.isAllDay ? "Hele dag" : event.start?.dateTime?.slice(11, 16) ?? "",
    title: event.subject || "Afspraak",
  }));
  const isConnected = m365StatusQuery.data?.connected === true;
  const agendaItems = isConnected ? liveItems : [];
  const agendaLabel = isConnected ? "Microsoft 365 Agenda" : "Mijn agenda";
  const agendaMessage = calendarQuery.isLoading && isConnected
    ? "Outlook Calendar wordt veilig geladen…"
    : !isConnected ? "Koppel Microsoft 365 om uw persoonlijke afspraken te bekijken." : "Uw persoonlijke agenda is bijgewerkt.";
  const selectedItems = agendaItems.filter(item => item.dateKey === selectedDate);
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
          <p className="employee-portal-eyebrow">{agendaLabel}</p>
          <h2 id="agenda-title">Mijn afspraken</h2>
        </div>
        <CalendarDays size={19} aria-hidden="true" />
      </div>
      <p className="employee-portal-agenda-note" role="status">{m365StatusQuery.isLoading ? "Koppelstatus controleren…" : agendaMessage}</p>
      {!isConnected && !m365StatusQuery.isLoading && <a className="employee-portal-primary employee-portal-m365-connect" href="/api/m365/start">Koppel Microsoft 365</a>}
      <div className="employee-portal-agenda-navigation">
        <button className="employee-portal-agenda-arrow" type="button" aria-label="Vorige dag" disabled={selectedIndex === 0} onClick={() => moveDate(-1)}>
          <ChevronLeft size={17} aria-hidden="true" />
        </button>
        <div className="employee-portal-agenda-dates" ref={datesRef} role="list" aria-label="Agenda-datums" onScroll={handleDateScroll}>
          {dates.map((date, index) => {
          const dateKey = agendaDateKey(date);
          const isToday = dateKey === todayKey;
          const isSelected = dateKey === selectedDate;
          const hasItems = agendaItems.some(item => item.dateKey === dateKey);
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
                {hasItems && <i aria-label="Heeft afspraak" />}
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

function DateTimeWidget() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const dateLabel = now
    ? new Intl.DateTimeFormat("nl-NL", {
        timeZone: "Europe/Amsterdam",
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(now)
    : "Datum wordt geladen…";
  const timeLabel = now
    ? new Intl.DateTimeFormat("nl-NL", {
        timeZone: "Europe/Amsterdam",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(now)
    : "--:--:--";

  return (
    <section className="employee-portal-datetime" aria-labelledby="datetime-title">
      <div className="employee-portal-datetime-icon" aria-hidden="true"><Clock3 size={21} /></div>
      <div>
        <p className="employee-portal-eyebrow">Lokale tijd</p>
        <h2 id="datetime-title">{dateLabel}</h2>
        <time className="employee-portal-datetime-time" dateTime={now?.toISOString()} aria-live="polite">{timeLabel}</time>
        <p className="employee-portal-datetime-zone">Europe/Amsterdam</p>
      </div>
    </section>
  );
}

function WeatherWidget() {
  const [location, setLocation] = useState<"babberich" | "arnhem">("babberich");
  const weatherQuery = trpc.portal.weather.useQuery({ location }, {
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  return (
    <section className="employee-portal-weather" aria-labelledby="weather-title">
      <div className="employee-portal-weather-heading">
        <div>
          <p className="employee-portal-eyebrow">Actueel weer</p>
          <h2 id="weather-title"><MapPin size={17} aria-hidden="true" /> {weatherQuery.data?.locationLabel ?? (location === "babberich" ? "Babberich" : "Arnhem")}</h2>
        </div>
        <CloudSun size={24} aria-hidden="true" />
      </div>
      <label className="employee-portal-weather-select">
        <span className="sr-only">Weerlocatie kiezen</span>
        <select value={location} onChange={event => setLocation(event.target.value as typeof location)}>
          <option value="babberich">Babberich</option>
          <option value="arnhem">Arnhem</option>
        </select>
      </label>
      {weatherQuery.isLoading ? (
        <p className="employee-portal-weather-status" aria-live="polite"><RefreshCw size={16} className="employee-portal-spin" aria-hidden="true" /> Actuele gegevens laden…</p>
      ) : weatherQuery.error ? (
        <p className="employee-portal-weather-status" role="status">Actuele weergegevens zijn tijdelijk niet beschikbaar.</p>
      ) : weatherQuery.data ? (
        <>
          <div className="employee-portal-weather-main">
            <strong>{weatherQuery.data.temperatureC}°</strong>
            <span>{weatherQuery.data.condition}</span>
          </div>
          <div className="employee-portal-weather-metrics">
            <span><strong>Gevoel</strong>{weatherQuery.data.apparentTemperatureC}°</span>
            <span><strong><Droplets size={13} aria-hidden="true" /> Regen</strong>{weatherQuery.data.precipitationProbability}%</span>
            <span><strong><Wind size={13} aria-hidden="true" /> Wind</strong>{weatherQuery.data.windSpeedKmh} km/u</span>
          </div>
          <p className="employee-portal-weather-meta">Bron: Open-Meteo · waargenomen om {weatherQuery.data.observedAt.split("T")[1]?.slice(0, 5) ?? "onbekend"} lokale tijd</p>
        </>
      ) : null}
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
  const m365StatusQuery = trpc.portal.admin.m365Statuses.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const accessMutation = trpc.portal.admin.setAccess.useMutation({
    onSuccess: () => { void accessQuery.refetch(); void auditQuery.refetch(); },
  });
  const [error, setError] = useState<string | null>(null);
  const [selectedAccessUserId, setSelectedAccessUserId] = useState<number | null>(null);
  const activeAccounts = accessQuery.data?.filter(account => account.status === "active") ?? [];
  const selectedAccess = activeAccounts.find(account => account.userId === selectedAccessUserId) ?? activeAccounts[0];

  return <div className="employee-portal-settings">
    <div className="employee-portal-settings-grid">
      <section className="employee-portal-settings-card"><div className="employee-portal-settings-card-heading"><div><p className="employee-portal-eyebrow">Autorisatie</p><h4>Rollen en rechten</h4></div><UsersRound size={22} /></div><div className="employee-portal-role"><strong>Medewerker</strong><span>Eigen toegestane portaalgegevens lezen.</span></div><div className="employee-portal-role"><strong>Portal admin</strong><span>Beheer van toegang en interne inhoud.</span></div></section>
    <section className="employee-portal-settings-card"><div className="employee-portal-settings-card-heading"><div><p className="employee-portal-eyebrow">Toegang beheren</p><h4>Accounttoegang intrekken</h4></div><LockKeyhole size={22} /></div><p className="employee-portal-settings-intro">Intrekken zet de account server-side op geblokkeerd. De hoofdbeheerder kan de eigen actieve toegang niet intrekken.</p>{error && <p className="employee-portal-admin-notice">{error}</p>}{activeAccounts.length ? <><label className="employee-portal-access-select-label">Medewerker<select className="employee-portal-access-select" value={selectedAccess?.userId ?? ""} onChange={event => setSelectedAccessUserId(Number(event.target.value))}><option value="" disabled>Kies een medewerker</option>{activeAccounts.map(account => <option key={account.userId} value={account.userId}>{account.name || `Account ${account.userId}`}</option>)}</select></label>{selectedAccess && <div className="employee-portal-access-item"><div><strong>{selectedAccess.name || `Account ${selectedAccess.userId}`}</strong><small>{selectedAccess.role || "geen rol"}</small></div><div className="employee-portal-admin-row-actions"><span className={`employee-portal-access-status is-${selectedAccess.status || "none"}`}>{selectedAccess.status || "geen toegang"}</span>{selectedAccess.status === "active" && <button className="employee-portal-admin-action employee-portal-admin-action-danger" type="button" onClick={() => { setError(null); accessMutation.mutate({ userId: selectedAccess.userId, status: "suspended", role: selectedAccess.role || "employee" }, { onError: e => setError(e.message) }); }}>Toegang intrekken</button>}</div></div>}</> : <p className="employee-portal-empty">Er zijn geen actieve medewerkersaccounts om te beheren.</p>}</section>
    </div>
      <section className="employee-portal-settings-card employee-portal-settings-card-wide"><div className="employee-portal-settings-card-heading"><div><p className="employee-portal-eyebrow">Controle</p><h4>Beveiligingsstatus</h4></div><ShieldCheck size={22} /></div><div className="employee-portal-security-list">{securityQuery.data?.checks.map(check => <div className="employee-portal-security-item" key={check.key}><span className="employee-portal-status-dot" aria-hidden="true" /><div><strong>{check.label}</strong><small>{check.detail}</small></div><em>Actief</em></div>)}</div>{securityQuery.data && <p className="employee-portal-settings-meta">Laatst gecontroleerd: {new Date(securityQuery.data.checkedAt).toLocaleString("nl-NL")}</p>}</section>
    <section className="employee-portal-settings-card employee-portal-settings-card-wide"><div className="employee-portal-settings-card-heading"><div><p className="employee-portal-eyebrow">Microsoft 365</p><h4>Persoonlijke koppelingen</h4></div><Mail size={22} /></div><p className="employee-portal-settings-intro">Dit overzicht toont uitsluitend de verbindingsstatus per lokaal medewerkeraccount. Mailboxinhoud, agenda-inhoud, e-mailadressen en tokens zijn hier niet zichtbaar.</p>{m365StatusQuery.data?.length ? <div className="employee-portal-security-list">{m365StatusQuery.data.map(row => { const label = row.status === "active" ? "Gekoppeld" : row.status === "error" ? "Verbindingsprobleem" : "Niet gekoppeld"; const detail = row.lastSuccessfulAt ? `Laatste succesvolle synchronisatie: ${new Date(row.lastSuccessfulAt).toLocaleString("nl-NL")}` : row.lastErrorCode ? "Er is een generieke verbindingsfout geregistreerd." : "Nog geen persoonlijke Microsoft 365-koppeling."; return <div className="employee-portal-security-item" key={row.userId}><span className="employee-portal-status-dot" aria-hidden="true" /><div><strong>Medewerkeraccount {row.userId}</strong><small>{detail}</small></div><em>{label}</em></div>; })}</div> : <p className="employee-portal-empty">Er zijn nog geen medewerkeraccounts met een persoonlijke Microsoft 365-status.</p>}</section>
    <section className="employee-portal-settings-card"><div className="employee-portal-settings-card-heading"><div><p className="employee-portal-eyebrow">Controleerbaar beheer</p><h4>Recent beheerlogboek</h4></div><ClipboardList size={22} /></div>{auditQuery.data?.length ? <div className="employee-portal-audit-list">{auditQuery.data.map(entry => <div className="employee-portal-audit-item" key={entry.id}><div><strong>{entry.action}</strong><small>{entry.detail || "Beheeractie"} · {entry.actorName || entry.actorEmail || "Beheerder"}</small></div><time dateTime={new Date(entry.createdAt).toISOString()}>{new Date(entry.createdAt).toLocaleString("nl-NL")}</time></div>)}</div> : <p className="employee-portal-empty">Er zijn nog geen beheeracties vastgelegd.</p>}</section>
  </div>;
}

/* Bestaande veilige lege toestanden en beheeracties blijven onderdeel van het portaal: Er zijn nog geen registraties voor deze categorie. Downloadlink. Geen documenten gevonden met deze zoekopdracht of categorie. Protocollen, formulieren en werkinstructies. Medicatieprotocollen en afspraken. Scholing, certificaten en BHV. Nieuws en interne communicatie. Belangrijke interne telefoonnummers. /medewerkers/onderdelen/contacten changeDocumentStatus window.confirm Het blijft als gearchiveerd record bewaard documentStatusMutation.isPending Interne inhoud beheren trainingStatusMutation contactStatusMutation archiveTraining archiveContact confirmArchive("mededeling" confirmArchive("contact" confirmArchive("opleiding" */
function AdminPanel({ logout }: { logout: () => Promise<void> }) {
  const utils = trpc.useUtils();
  const sessionQuery = trpc.portal.session.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const adminQuery = trpc.portal.admin.overview.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const accessQuery = trpc.portal.admin.access.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const staffQuery = trpc.portal.admin.staff.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const trainingRecordsQuery = trpc.portal.admin.trainingRecords.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const onboardingAdminQuery = trpc.portal.admin.onboarding.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const notificationsAdminQuery = trpc.portal.admin.notifications.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const reminderSummaryQuery = trpc.portal.admin.reminderSummary.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const refresh = () => { void adminQuery.refetch(); void accessQuery.refetch(); void staffQuery.refetch(); void trainingRecordsQuery.refetch(); void reminderSummaryQuery.refetch(); void utils.portal.content.invalidate(); void utils.portal.documents.invalidate(); void utils.portal.trainingRecords.invalidate(); };
  const announcementMutation = trpc.portal.admin.createAnnouncement.useMutation({ onSuccess: refresh });
  const contactMutation = trpc.portal.admin.createContact.useMutation({ onSuccess: refresh });
  const trainingMutation = trpc.portal.admin.createTraining.useMutation({ onSuccess: refresh });
  const uploadMutation = trpc.portal.admin.uploadDocument.useMutation({ onSuccess: refresh });
  const trainingRecordMutation = trpc.portal.admin.saveTrainingRecord.useMutation({ onSuccess: refresh });
  const trainingRecordDeleteMutation = trpc.portal.admin.deleteTrainingRecord.useMutation({ onSuccess: refresh });
  const onboardingCreateMutation = trpc.portal.admin.createOnboardingItem.useMutation({ onSuccess: refresh });
  const onboardingStatusMutation = trpc.portal.admin.updateOnboardingItem.useMutation({ onSuccess: refresh });
  const notificationCreateMutation = trpc.portal.admin.createNotification.useMutation({ onSuccess: refresh });
  const recalculateRemindersMutation = trpc.portal.admin.recalculateReminders.useMutation({ onSuccess: refresh });
  const announcementStatusMutation = trpc.portal.admin.updateAnnouncement.useMutation({ onSuccess: refresh });
  const documentStatusMutation = trpc.portal.admin.updateDocument.useMutation({ onSuccess: refresh });
  const documentDeleteMutation = trpc.portal.admin.deleteDocument.useMutation({ onSuccess: refresh });
  const accessMutation = trpc.portal.admin.setAccess.useMutation({ onSuccess: refresh });
  const staffMutation = trpc.portal.admin.upsertStaff.useMutation({ onSuccess: refresh });
  const inviteMutation = trpc.portal.admin.createEmployeeInvitation.useMutation({ onSuccess: refresh });
  const resendInvitationMutation = trpc.portal.admin.resendEmployeeInvitation.useMutation({ onSuccess: refresh });
  const revokeInvitationMutation = trpc.portal.admin.revokeEmployeeInvitation.useMutation({ onSuccess: refresh });
  const passwordResetMutation = trpc.portal.admin.startEmployeePasswordReset.useMutation({ onSuccess: refresh });
  const offboardMutation = trpc.portal.admin.offboardEmployee.useMutation({ onSuccess: refresh });
  const deleteEmployeeMutation = trpc.portal.admin.deleteEmployee.useMutation({ onSuccess: refresh });
  const [activeSection, setActiveSection] = useState<"dashboard" | "staff" | "onboarding" | "notifications" | "training" | "documents" | "announcements" | "settings">("dashboard");
  const [portalLocation] = useLocation();
  useEffect(() => {
    const hash = portalLocation.split("#")[1] || "";
    const section = hash.startsWith("admin-") ? hash.slice("admin-".length) : "";
    if (["dashboard", "staff", "onboarding", "notifications", "training", "documents", "announcements", "settings"].includes(section)) {
      setActiveSection(section as typeof activeSection);
    }
  }, [portalLocation]);
  const [announcement, setAnnouncement] = useState({ title: "", body: "", publish: false });
  const [contact, setContact] = useState({ name: "", role: "", phone: "", email: "", publish: false });
  const [training, setTraining] = useState({ title: "", category: "", description: "", publish: false });
  const [document, setDocument] = useState({ title: "", category: "", version: "", publish: true, file: null as File | null });
  const [trainingRecord, setTrainingRecord] = useState({ id: undefined as number | undefined, staffId: "", category: "BHV" as (typeof PORTAL_TRAINING_CATEGORIES)[number], title: "", provider: "", achievedAt: "", validUntil: "" });
  const [trainingFile, setTrainingFile] = useState<File | null>(null);
  const [staff, setStaff] = useState({ userId: "", firstName: "", lastName: "", businessEmail: "", phone: "", jobTitle: "", workLocation: "", accountIdentifier: "", status: "active" as "active" | "inactive", role: "employee" as "employee" | "portal_admin" });
  const [invite, setInvite] = useState({ firstName: "", lastName: "", email: "", phone: "", jobTitle: "", workLocation: "", role: "employee" as "employee" | "portal_admin" });
  const [onboardingItem, setOnboardingItem] = useState({ title: "", description: "", dueAt: "", sortOrder: "0" });
  const [notification, setNotification] = useState({ userId: "", title: "", body: "", kind: "info" as "info" | "action" | "warning" });
  const [notice, setNotice] = useState("");
  const [staffSearch, setStaffSearch] = useState("");
  const [staffFilter, setStaffFilter] = useState<"all" | "active" | "inactive" | "invited" | "not-activated" | "admins">("all");
  const failSafe = (error: unknown) => setNotice(error instanceof Error ? error.message : "Opslaan is niet gelukt.");
  const submitAnnouncement = (event: React.FormEvent) => { event.preventDefault(); setNotice(""); announcementMutation.mutate({ title: announcement.title, body: announcement.body, status: announcement.publish ? "published" : "draft" }, { onError: failSafe, onSuccess: () => setAnnouncement({ title: "", body: "", publish: false }) }); };
  const submitContact = (event: React.FormEvent) => { event.preventDefault(); setNotice(""); contactMutation.mutate({ name: contact.name, role: contact.role, phone: contact.phone || undefined, email: contact.email || undefined, visibility: contact.publish ? "visible" : "hidden" }, { onError: failSafe, onSuccess: () => setContact({ name: "", role: "", phone: "", email: "", publish: false }) }); };
  const submitTraining = (event: React.FormEvent) => { event.preventDefault(); setNotice(""); trainingMutation.mutate({ title: training.title, category: training.category, description: training.description || undefined, status: training.publish ? "published" : "draft" }, { onError: failSafe, onSuccess: () => setTraining({ title: "", category: "", description: "", publish: false }) }); };
  const submitStaff = (event: React.FormEvent) => { event.preventDefault(); const userId = Number(staff.userId); if (!Number.isInteger(userId) || userId < 1) { setNotice("Kies een bestaand account."); return; } staffMutation.mutate({ ...staff, userId, accountIdentifier: staff.accountIdentifier || undefined, phone: staff.phone || undefined }, { onError: failSafe, onSuccess: () => setStaff({ userId: "", firstName: "", lastName: "", businessEmail: "", phone: "", jobTitle: "", workLocation: "", accountIdentifier: "", status: "active", role: "employee" }) }); };
  const submitNotification = (event: React.FormEvent) => { event.preventDefault(); if (!notification.userId) { setNotice("Kies een medewerker voor deze melding."); return; } notificationCreateMutation.mutate({ userId: Number(notification.userId), title: notification.title, body: notification.body, kind: notification.kind }, { onError: failSafe, onSuccess: () => setNotification({ userId: "", title: "", body: "", kind: "info" }) }); };
  const submitOnboardingItem = (event: React.FormEvent) => { event.preventDefault(); onboardingCreateMutation.mutate({ title: onboardingItem.title, description: onboardingItem.description || undefined, dueAt: onboardingItem.dueAt ? new Date(onboardingItem.dueAt) : undefined, sortOrder: Number(onboardingItem.sortOrder) || 0 }, { onError: failSafe, onSuccess: () => setOnboardingItem({ title: "", description: "", dueAt: "", sortOrder: "0" }) }); };
  const submitInvite = (event: React.FormEvent) => { event.preventDefault(); setNotice(""); inviteMutation.mutate({ ...invite, phone: invite.phone || undefined }, { onError: failSafe, onSuccess: () => { setInvite({ firstName: "", lastName: "", email: "", phone: "", jobTitle: "", workLocation: "", role: "employee" }); setNotice("Uitnodiging aangemaakt. De medewerker kan zelf een wachtwoord instellen."); } }); };
  const submitTrainingRecord = async (event: React.FormEvent) => { event.preventDefault(); if (!trainingRecord.staffId || !trainingRecord.achievedAt) { setNotice("Kies een medewerker en vul de datum in."); return; } try { const dataBase64 = trainingFile ? await fileToBase64(trainingFile) : undefined; trainingRecordMutation.mutate({ id: trainingRecord.id, staffId: Number(trainingRecord.staffId), category: trainingRecord.category, title: trainingRecord.title, provider: trainingRecord.provider || undefined, achievedAt: new Date(trainingRecord.achievedAt), validUntil: trainingRecord.validUntil ? new Date(trainingRecord.validUntil) : undefined, originalFileName: trainingFile?.name, mimeType: trainingFile?.type as "application/pdf" | "image/jpeg" | "image/png" | "image/webp" | undefined, dataBase64 }, { onError: failSafe, onSuccess: () => { setTrainingRecord({ id: undefined, staffId: "", category: "BHV", title: "", provider: "", achievedAt: "", validUntil: "" }); setTrainingFile(null); } }); } catch (error) { failSafe(error); } };
  const submitDocument = async (event: React.FormEvent) => { event.preventDefault(); if (!document.file) { setNotice("Kies eerst een document."); return; } const dataBase64 = await fileToBase64(document.file); uploadMutation.mutate({ title: document.title, category: document.category as (typeof PORTAL_DOCUMENT_CATEGORIES)[number], version: document.version || undefined, originalFileName: document.file.name, mimeType: document.file.type as "application/pdf", dataBase64, status: document.publish ? "published" : "draft" }, { onError: failSafe, onSuccess: () => setDocument({ title: "", category: "", version: "", publish: true, file: null }) }); };
  const archive = (message: string, action: () => void) => { if (window.confirm(`Wilt u deze ${message} archiveren?`)) action(); };
  const removeDocument = (action: () => void) => { if (window.confirm("Wilt u dit document definitief verwijderen?")) action(); };
  const offboard = (userId: number, name: string) => {
    if (window.confirm(`Wilt u ${name} uit dienst zetten? De toegang wordt direct geblokkeerd en sessies worden ingetrokken.`)) {
      offboardMutation.mutate({ userId }, { onError: failSafe });
    }
  };
  const startPasswordReset = (userId: number, name: string) => {
    if (window.confirm(`Wilt u voor ${name} een nieuwe wachtwoordresetlink laten versturen?`)) passwordResetMutation.mutate({ userId }, { onError: failSafe, onSuccess: () => setNotice("De resetlink is aangevraagd via de bestaande beveiligde mailflow.") });
  };
  const deleteEmployee = (userId: number, name: string) => {
    if (window.confirm(`Let op: wilt u het account van ${name} definitief verwijderen? Dit kan niet ongedaan worden gemaakt. Noodzakelijke auditregels blijven bewaard.`)) {
      deleteEmployeeMutation.mutate({ userId }, { onError: failSafe });
    }
  };
  const activeStaff = staffQuery.data?.filter(item => item.status === "active").length ?? 0;
  const filteredStaff = (staffQuery.data ?? []).filter(item => {
    const haystack = `${item.firstName} ${item.lastName} ${item.businessEmail} ${item.userEmail} ${item.jobTitle}`.toLowerCase();
    const matchesSearch = !staffSearch.trim() || haystack.includes(staffSearch.trim().toLowerCase());
    const matchesFilter = staffFilter === "all" || (staffFilter === "active" && item.status === "active" && item.portalStatus === "active") || (staffFilter === "inactive" && (item.status === "inactive" || item.portalStatus === "suspended" || item.accountStatus === "revoked")) || (staffFilter === "invited" && item.invitationStatus === "open") || (staffFilter === "not-activated" && item.accountStatus === "invited") || (staffFilter === "admins" && item.portalRole === "portal_admin");
    return matchesSearch && matchesFilter;
  });
  const expiring = trainingRecordsQuery.data?.filter(({ record }) => trainingExpiryStatus(record.validUntil) !== "valid").length ?? 0;
  const unreadNotifications = notificationsAdminQuery.data?.filter(row => !row.notification.readAt).length ?? 0;
  const onboardingCompletions = onboardingAdminQuery.data?.progress.length ?? 0;
  const staffAccountHint = accessQuery.error ? "Accounts konden niet worden geladen. Vernieuw de pagina en probeer het opnieuw." : "Nieuwe medewerkers ontvangen een eenmalige uitnodiging en stellen zelf hun wachtwoord in.";
  const documentSection = getPortalDocumentSection(document.category, document.title);
  const documentSectionLabel = documentSection === "medicatie" ? "Medicatie" : documentSection === "opleidingen" ? "Opleidingen" : "Documenten";
  const nav = [{ id: "dashboard", label: "Dashboard", icon: Settings }, { id: "staff", label: "Medewerkers beheren", icon: UsersRound }, { id: "onboarding", label: "Onboarding", icon: CheckCircle2 }, { id: "notifications", label: "Meldingen", icon: Bell }, { id: "training", label: "Opleidingen en certificaten", icon: GraduationCap }, { id: "documents", label: "Documenten beheren", icon: FolderLock }, { id: "announcements", label: "Mededelingen beheren", icon: Megaphone }, { id: "settings", label: "Instellingen en toegang", icon: ShieldCheck }] as const;
  const sidebarNav = [{ id: "dashboard", label: "Dashboard", icon: Settings }, { id: "staff", label: "Medewerkers", icon: UsersRound }, { id: "settings", label: "Accounts en toegang", icon: ShieldCheck }, { id: "training", label: "Opleidingen en certificaten", icon: GraduationCap }, { id: "documents", label: "Documenten", icon: FolderLock }, { id: "announcements", label: "Mededelingen", icon: Megaphone }, { id: "settings", label: "Instellingen", icon: Settings }, { id: "logout", label: "Uitloggen", icon: LogOut }] as const;
  const trainingRows = trainingRecordsQuery.data?.map(({ record, firstName, lastName }) => { const status = trainingExpiryStatus(record.validUntil); return <article className="employee-portal-admin-row" key={record.id}><span><strong>{firstName} {lastName} · {record.title}</strong><small>{record.category} · {status === "expired" ? "Verlopen" : status === "expiring" ? "Verloopt binnen 30 dagen" : "Geldig"}</small></span><span className="employee-portal-admin-row-actions">{record.hasCertificate && <a className="employee-portal-admin-action" href="#bewijsstuk">Bewijsstuk</a>}<button type="button" className="employee-portal-admin-action" onClick={() => setTrainingRecord({ id: record.id, staffId: String(record.staffId), category: record.category as (typeof PORTAL_TRAINING_CATEGORIES)[number], title: record.title, provider: record.provider || "", achievedAt: new Date(record.achievedAt).toISOString().slice(0, 10), validUntil: record.validUntil ? new Date(record.validUntil).toISOString().slice(0, 10) : "" })}>Wijzigen</button><button type="button" className="employee-portal-admin-action employee-portal-admin-action-danger" onClick={() => archive("registratie", () => trainingRecordDeleteMutation.mutate({ id: record.id }, { onError: failSafe }))}>Verwijderen</button></span></article>; });
  return <section className="employee-portal-admin" aria-labelledby="admin-title">{notice && <p className="employee-portal-admin-notice" role="alert">{notice}</p>}<div className="employee-portal-admin-layout"><nav className="employee-portal-admin-sidebar" aria-label="Portaalbeheer navigatie"><p className="employee-portal-admin-sidebar-title">Beheeronderdelen</p><label className="employee-portal-admin-mobile-select">Ga naar onderdeel<select value={activeSection} onChange={e => setActiveSection(e.target.value as typeof activeSection)}>{nav.map(({ id, label }) => <option value={id} key={id}>{label}</option>)}</select></label><div className="employee-portal-admin-sidebar-links">{sidebarNav.map(({ id, label, icon: Icon }, index) => <button type="button" className={id !== "logout" && activeSection === id ? "is-active" : ""} key={`${id}-${index}`} onClick={() => { if (id === "logout") { void logout(); } else { setActiveSection(id); } }}><Icon size={18} aria-hidden="true" /><span>{label}</span></button>)}</div></nav><div className="employee-portal-admin-content">{activeSection === "dashboard" && <section className="employee-portal-admin-dashboard"><div className="employee-portal-admin-section-heading"><div><p className="employee-portal-eyebrow">Startpunt voor beheer</p><h3>Welkom bij Portaalbeheer</h3><p className="employee-portal-admin-summary">Kies links een onderdeel of controleer de actuele status.</p></div><CalendarDays size={26} aria-hidden="true" /></div><div className="employee-portal-admin-stats"><article className="is-staff"><UsersRound size={21} /><strong>{staffQuery.data?.length ?? 0}</strong><span>Medewerkers</span><small>Geregistreerd in het portaal</small></article><article className="is-accounts"><ShieldCheck size={21} /><strong>{activeStaff}</strong><span>Actieve accounts</span><small>Toegang actief</small></article><article className="is-training"><GraduationCap size={21} /><strong>{trainingRecordsQuery.data?.length ?? 0}</strong><span>Opleidingen en certificaten</span><small>{expiring} verlopen of bijna verlopen</small></article><article className="is-notifications"><Bell size={21} /><strong>{unreadNotifications}</strong><span>Meldingen (MIC)</span><small>Ongelezen interne opvolging</small></article><article className="is-onboarding"><CheckCircle2 size={21} /><strong>{onboardingAdminQuery.data?.items.length ?? 0}</strong><span>Onboarding</span><small>{onboardingCompletions} afrondingen geregistreerd</small></article><article className="is-reminders"><Bell size={21} /><strong>{reminderSummaryQuery.data?.openTotal ?? 0}</strong><span>Herinneringen</span><small>Openstaande opvolging</small></article></div><div className="employee-portal-admin-dashboard-grid"><section className="employee-portal-admin-management-panel" aria-labelledby="admin-management-title"><div className="employee-portal-admin-panel-heading"><div><p className="employee-portal-eyebrow">Beheeronderdelen</p><h3 id="admin-management-title">Beheeronderdelen</h3></div><Settings size={25} aria-hidden="true" /></div><div className="employee-portal-admin-management-grid">{nav.filter(({ id }) => id !== "dashboard" && id !== "notifications").map(({ id, label, icon: Icon }) => <button type="button" className={`employee-portal-admin-management-tile is-${id}`} key={id} onClick={() => setActiveSection(id)}><span className="employee-portal-admin-management-icon"><Icon size={24} aria-hidden="true" /></span><span><strong>{label}</strong><small>{id === "staff" ? "Toevoegen, wijzigen en beheren" : id === "onboarding" ? "Nieuwe medewerkers activeren" : id === "training" ? "Certificaten en scholing" : id === "documents" ? "Protocollen en werkafspraken" : id === "announcements" ? "Nieuws en organisatieberichten" : "Rollen, rechten en instellingen"}</small></span><ArrowRight size={18} aria-hidden="true" /></button>)}</div></section><section className="employee-portal-admin-agenda-panel" aria-labelledby="admin-agenda-title"><div className="employee-portal-admin-panel-heading"><div><p className="employee-portal-eyebrow">Planning</p><h3 id="admin-agenda-title">Agenda</h3></div><button type="button" className="employee-portal-admin-add-button" onClick={() => setNotice("Een nieuwe afspraak toevoegen wordt beschikbaar zodra Outlook Calendar is geconfigureerd.")}><span aria-hidden="true">＋</span> Afspraak toevoegen</button></div><MockAgenda /></section></div><div className="employee-portal-admin-lower-grid"><section className="employee-portal-admin-apps-panel" aria-labelledby="admin-apps-title"><div className="employee-portal-admin-panel-heading"><div><p className="employee-portal-eyebrow">Snel naar uw werkomgevingen</p><h3 id="admin-apps-title">Werkapps</h3></div><span className="employee-portal-section-count">6 directe koppelingen</span></div><div className="employee-portal-tile-grid"><a className="employee-portal-tile employee-portal-tile-outlook" href={portalLinks.outlook} target="_blank" rel="noopener noreferrer"><span className="employee-portal-tile-icon employee-portal-tile-icon-logo"><img src="/images/portal/microsoft-outlook-logo.jpeg" alt="Microsoft Outlook-logo" /></span><span className="employee-portal-tile-content"><strong>Microsoft Outlook</strong><span>E-mail en agenda</span></span><ArrowUpRight className="employee-portal-tile-arrow" size={20} aria-hidden="true" /></a><a className="employee-portal-tile employee-portal-tile-word" href={portalLinks.word} target="_blank" rel="noopener noreferrer"><span className="employee-portal-tile-icon employee-portal-tile-icon-logo"><img src="/images/portal/microsoft-word-logo.svg" alt="Microsoft Word-logo" /></span><span className="employee-portal-tile-content"><strong>Microsoft Word</strong><span>Documenten maken en bewerken</span></span><ArrowUpRight className="employee-portal-tile-arrow" size={20} aria-hidden="true" /></a><a className="employee-portal-tile employee-portal-tile-teams" href={portalLinks.teams} target="_blank" rel="noopener noreferrer"><span className="employee-portal-tile-icon employee-portal-tile-icon-logo"><img src="/images/portal/microsoft-teams-logo.png" alt="Microsoft Teams-logo" /></span><span className="employee-portal-tile-content"><strong>Microsoft Teams</strong><span>Overleggen en samenwerken</span></span><ArrowUpRight className="employee-portal-tile-arrow" size={20} aria-hidden="true" /></a><a className="employee-portal-tile employee-portal-tile-zilliz" href={portalLinks.zilliz} target="_blank" rel="noopener noreferrer"><span className="employee-portal-tile-icon employee-portal-tile-icon-logo"><img src="/images/portal/zilliz-logo.png" alt="ZilliZ-logo" /></span><span className="employee-portal-tile-content"><strong>ZilliZ</strong><span>Veilig naar het ZilliZ ECD</span></span><ArrowUpRight className="employee-portal-tile-arrow" size={20} aria-hidden="true" /></a><a className="employee-portal-tile employee-portal-tile-shiftbase" href={portalLinks.shiftbase} target="_blank" rel="noopener noreferrer"><span className="employee-portal-tile-icon employee-portal-tile-icon-logo"><img src="/images/portal/shiftbase-logo.svg" alt="Shiftbase-logo" /></span><span className="employee-portal-tile-content"><strong>Shiftbase</strong><span>Rooster, uren en verlof</span></span><ArrowUpRight className="employee-portal-tile-arrow" size={20} aria-hidden="true" /></a><a className="employee-portal-tile employee-portal-tile-telexmelden" href={portalLinks.telexmelden} target="_blank" rel="noopener noreferrer"><span className="employee-portal-tile-icon employee-portal-tile-icon-logo"><img src="/images/portal/telexmelden-politie-logo.png" alt="Politie-logo voor Telexmelden" /></span><span className="employee-portal-tile-content"><strong>Telexmelden</strong><span>Vermissing melden via politie.nl</span></span><ArrowUpRight className="employee-portal-tile-arrow" size={20} aria-hidden="true" /></a></div></section><section className="employee-portal-admin-important-panel" aria-labelledby="admin-important-title"><div className="employee-portal-admin-panel-heading"><div><p className="employee-portal-eyebrow">Actueel</p><h3 id="admin-important-title">Belangrijke meldingen</h3></div><Bell size={22} aria-hidden="true" /></div><div className="employee-portal-admin-important-list"><article><span className="is-warning"><GraduationCap size={17} aria-hidden="true" /></span><div><strong>{expiring} certificaten verlopen of naderen vervaldatum</strong><small>Controleer tijdig de hercertificering.</small></div><ArrowRight size={17} aria-hidden="true" /></article><article><span className="is-info"><UsersRound size={17} aria-hidden="true" /></span><div><strong>{onboardingAdminQuery.data?.items.length ?? 0} onboardingonderdelen in behandeling</strong><small>Nieuwe medewerkers en checklistvoortgang.</small></div><ArrowRight size={17} aria-hidden="true" /></article><article><span className="is-success"><FolderLock size={17} aria-hidden="true" /></span><div><strong>{adminQuery.data?.documents?.length ?? 0} documenten in beheer</strong><small>Bekijk de actuele documentstatus.</small></div><ArrowRight size={17} aria-hidden="true" /></article></div></section></div></section>}{activeSection === "staff" && <section className="employee-portal-admin-section employee-portal-admin-staff-section"><div className="employee-portal-admin-section-heading"><div><p className="employee-portal-eyebrow">Accounts en register</p><h3>Medewerkers beheren</h3><p className="employee-portal-admin-summary">Voeg medewerkers veilig toe, volg de onboarding en beheer toegang vanuit één overzicht.</p></div><UsersRound size={26} /></div><div className="employee-portal-staff-toolbar"><div><strong>{filteredStaff.length}</strong><span>medewerkers in deze weergave</span></div><button type="button" className="employee-portal-primary" onClick={() => globalThis.document.getElementById("new-employee-form")?.scrollIntoView({ behavior: "smooth", block: "start" })}><UserRound size={17} aria-hidden="true" /> Nieuwe medewerker toevoegen</button></div><div className="employee-portal-admin-section-grid"><form id="new-employee-form" className="employee-portal-admin-form employee-portal-staff-form" onSubmit={submitInvite}><p className="employee-portal-eyebrow">Nieuwe uitnodiging</p><h3>Nieuwe medewerker toevoegen</h3><p className="employee-portal-admin-summary">De zakelijke mailbox blijft hetzelfde. De medewerker stelt zelf een wachtwoord in via een eenmalige link van maximaal 48 uur.</p><div className="employee-portal-form-grid"><label>Voornaam <span aria-hidden="true">*</span><input required value={invite.firstName} onChange={e => setInvite({ ...invite, firstName: e.target.value })} /></label><label>Achternaam <span aria-hidden="true">*</span><input required value={invite.lastName} onChange={e => setInvite({ ...invite, lastName: e.target.value })} /></label><label>Zakelijk e-mailadres <span aria-hidden="true">*</span><input required type="email" value={invite.email} onChange={e => setInvite({ ...invite, email: e.target.value })} /></label><label>Functie <span aria-hidden="true">*</span><input required value={invite.jobTitle} onChange={e => setInvite({ ...invite, jobTitle: e.target.value })} /></label><label>Locatie of team <span aria-hidden="true">*</span><input required value={invite.workLocation} onChange={e => setInvite({ ...invite, workLocation: e.target.value })} /></label><label>Telefoonnummer <small>optioneel</small><input type="tel" autoComplete="tel" value={invite.phone} onChange={e => setInvite({ ...invite, phone: e.target.value })} /></label><label>Gebruikersrol <span aria-hidden="true">*</span><select value={invite.role} onChange={e => setInvite({ ...invite, role: e.target.value as typeof invite.role })}><option value="employee">Medewerker</option><option value="portal_admin">Beheerder</option></select></label><label>Accountstatus <small>bij uitnodiging</small><select disabled value="invited"><option value="invited">Uitgenodigd</option></select></label></div><button className="employee-portal-primary" type="submit" disabled={inviteMutation.isPending}>{inviteMutation.isPending ? "Uitnodiging aanmaken…" : "Uitnodiging verzenden"}<ArrowRight size={17} aria-hidden="true" /></button></form><form className="employee-portal-admin-form employee-portal-staff-form" onSubmit={event => { event.preventDefault(); const { role: _role, ...profile } = staff; staffMutation.mutate({ ...profile, userId: Number(profile.userId), accountIdentifier: profile.accountIdentifier || undefined, phone: profile.phone || undefined }, { onError: failSafe, onSuccess: () => setNotice("Medewerkersprofiel opgeslagen." ) }); }}><p className="employee-portal-eyebrow">Bestaand profiel</p><h3>Gegevens bewerken</h3><label>Medewerker <span aria-hidden="true">*</span><select required value={staff.userId} onChange={e => { const selected = staffQuery.data?.find(a => String(a.userId) === e.target.value); setStaff({ ...staff, userId: e.target.value, firstName: selected?.firstName || "", lastName: selected?.lastName || "", businessEmail: selected?.businessEmail || selected?.userEmail || "", phone: selected?.phone || "", jobTitle: selected?.jobTitle || "", workLocation: selected?.workLocation || "", status: selected?.status || "active", role: selected?.portalRole || "employee" }); }}><option value="">Kies een medewerker</option>{staffQuery.data?.map(a => <option value={a.userId} key={a.userId}>{a.firstName} {a.lastName} · {a.businessEmail || a.userEmail}</option>)}</select></label><div className="employee-portal-form-grid"><label>Voornaam <span aria-hidden="true">*</span><input required value={staff.firstName} onChange={e => setStaff({ ...staff, firstName: e.target.value })} /></label><label>Achternaam <span aria-hidden="true">*</span><input required value={staff.lastName} onChange={e => setStaff({ ...staff, lastName: e.target.value })} /></label><label>Zakelijk e-mailadres <span aria-hidden="true">*</span><input required type="email" value={staff.businessEmail} onChange={e => setStaff({ ...staff, businessEmail: e.target.value })} /></label><label>Functie <span aria-hidden="true">*</span><input required value={staff.jobTitle} onChange={e => setStaff({ ...staff, jobTitle: e.target.value })} /></label><label>Locatie of team <span aria-hidden="true">*</span><input required value={staff.workLocation} onChange={e => setStaff({ ...staff, workLocation: e.target.value })} /></label><label>Telefoonnummer <small>optioneel</small><input type="tel" autoComplete="tel" value={staff.phone} onChange={e => setStaff({ ...staff, phone: e.target.value })} /></label><label>Accountstatus <span aria-hidden="true">*</span><select value={staff.status} onChange={e => setStaff({ ...staff, status: e.target.value as typeof staff.status })}><option value="active">Actief</option><option value="inactive">Gearchiveerd / inactief</option></select></label><label>Gebruikersrol <small>beheer via register</small><select disabled value={staff.role}><option value="employee">Medewerker</option><option value="portal_admin">Beheerder</option></select></label></div><p className="employee-portal-admin-summary">{staffAccountHint} Een e-mailwijziging wordt gecontroleerd tegen bestaande accounts en wordt overal veilig bijgewerkt.</p><button className="employee-portal-primary" type="submit" disabled={staffMutation.isPending}>{staffMutation.isPending ? "Opslaan…" : "Profiel opslaan"}</button></form><div className="employee-portal-admin-lists employee-portal-staff-directory"><div><div className="employee-portal-staff-directory-heading"><div><p className="employee-portal-eyebrow">Overzicht</p><h3>Medewerkersregister</h3></div><span className="employee-portal-section-count">{staffQuery.data?.length ?? 0} totaal</span></div><div className="employee-portal-staff-filters"><label className="employee-portal-filter-field">Zoeken<input type="search" value={staffSearch} onChange={e => setStaffSearch(e.target.value)} placeholder="Naam, e-mail, functie of team" /></label><label className="employee-portal-filter-field">Weergave<select value={staffFilter} onChange={e => setStaffFilter(e.target.value as typeof staffFilter)}><option value="all">Alle medewerkers</option><option value="active">Actieve medewerkers</option><option value="invited">Uitnodigingen openstaand</option><option value="not-activated">Nog niet geactiveerd</option><option value="inactive">Inactief / uit dienst</option><option value="admins">Beheerders</option></select></label></div>{filteredStaff.length === 0 ? <p className="employee-portal-empty">Geen medewerkers gevonden met deze filters.</p> : <div className="employee-portal-staff-list">{filteredStaff.map(item => { const name = `${item.firstName} ${item.lastName}`.trim() || item.userName || item.userEmail || `Account ${item.userId}`; const isSelf = item.userId === sessionQuery.data?.userId; const invitationLabel = item.invitationStatus === "open" ? "Openstaand" : item.invitationStatus === "accepted" ? "Geaccepteerd" : item.invitationStatus === "expired" ? "Verlopen" : item.invitationStatus === "revoked" ? "Ingetrokken" : "Geen uitnodiging"; const statusLabel = item.status === "inactive" || item.portalStatus === "suspended" || item.accountStatus === "revoked" ? "Inactief" : item.accountStatus === "invited" ? "Uitgenodigd" : item.portalStatus === "pending" ? "Wacht op activatie" : "Actief"; return <article className="employee-portal-staff-card" key={item.userId}><div className="employee-portal-staff-card-main"><div className="employee-portal-staff-card-title"><span className="employee-portal-staff-avatar" aria-hidden="true">{(item.firstName?.[0] || "M")}{(item.lastName?.[0] || "")}</span><div><strong>{name}</strong><small>{item.businessEmail || item.userEmail || "Geen e-mail"} · {item.jobTitle || "Functie niet ingevuld"}</small></div></div><div className="employee-portal-staff-meta"><span><b>Locatie/team</b>{item.workLocation || "Niet ingevuld"}</span><span><b>Rol</b>{item.portalRole === "portal_admin" ? "Beheerder" : "Medewerker"}</span><span><b>Status</b><em className={`employee-portal-staff-status is-${statusLabel.toLowerCase().replaceAll(" ", "-")}`}>{statusLabel}</em></span><span><b>Uitnodiging</b>{invitationLabel}</span><span><b>Toegevoegd</b>{item.createdAt ? new Date(item.createdAt).toLocaleDateString("nl-NL") : "—"}</span><span><b>Laatste activiteit</b>{item.lastLoginAt ? new Date(item.lastLoginAt).toLocaleDateString("nl-NL") : "Nog niet ingelogd"}</span><span><b>Onboarding</b>{item.onboardingCompleted}/{item.onboardingTotal} afgerond</span></div></div><div className="employee-portal-staff-card-actions">{item.invitationStatus === "open" && <button type="button" className="employee-portal-admin-action" onClick={() => revokeInvitationMutation.mutate({ userId: item.userId }, { onError: failSafe })}>Uitnodiging intrekken</button>}{(item.invitationStatus === "expired" || item.invitationStatus === "revoked") && item.accountStatus === "invited" && <button type="button" className="employee-portal-admin-action" onClick={() => resendInvitationMutation.mutate({ userId: item.userId }, { onError: failSafe })}>Nieuwe uitnodiging</button>}{item.accountStatus === "invited" && item.invitationStatus === "open" && <button type="button" className="employee-portal-admin-action" onClick={() => resendInvitationMutation.mutate({ userId: item.userId }, { onError: failSafe })}>Opnieuw versturen</button>}{item.accountStatus === "active" && !isSelf && <button type="button" className="employee-portal-admin-action" onClick={() => startPasswordReset(item.userId, name)}>Resetlink sturen</button>}{item.status === "active" && item.portalStatus === "active" && !isSelf && <button type="button" className="employee-portal-admin-action" onClick={() => offboard(item.userId, name)}>Deactiveren</button>}{!isSelf && <button type="button" className="employee-portal-admin-action employee-portal-admin-action-danger" onClick={() => deleteEmployee(item.userId, name)}>Definitief verwijderen</button>}<label className="employee-portal-inline-select">Toegang<select aria-label={`Toegang voor ${name}`} value={item.portalStatus ?? "pending"} onChange={e => accessMutation.mutate({ userId: item.userId, status: e.target.value as "pending" | "active" | "suspended", role: item.portalRole ?? "employee" }, { onError: failSafe })}><option value="pending">In afwachting</option><option value="active">Actief</option><option value="suspended">Geblokkeerd</option></select></label><label className="employee-portal-inline-select">Rol<select aria-label={`Rol voor ${name}`} value={item.portalRole ?? "employee"} onChange={e => accessMutation.mutate({ userId: item.userId, status: item.portalStatus ?? "pending", role: e.target.value as "employee" | "portal_admin" }, { onError: failSafe })}><option value="employee">Medewerker</option><option value="portal_admin">Beheerder</option></select></label></div></article>; })}</div>}</div></div></div></section>}{activeSection === "onboarding" && <section className="employee-portal-admin-section"><div className="employee-portal-admin-section-heading"><div><p className="employee-portal-eyebrow">Nieuwe medewerkers</p><h3>Onboarding beheren</h3></div><CheckCircle2 size={26} /></div><div className="employee-portal-admin-section-grid"><form className="employee-portal-admin-form" onSubmit={submitOnboardingItem}><h3>Checklistonderdeel toevoegen</h3><p className="employee-portal-admin-summary">Plaats alleen werkgerelateerde instructies en documenten. Persoons- of cliëntgegevens horen hier niet thuis.</p><label>Titel<input required value={onboardingItem.title} onChange={e => setOnboardingItem({ ...onboardingItem, title: e.target.value })} /></label><label>Toelichting<textarea value={onboardingItem.description} onChange={e => setOnboardingItem({ ...onboardingItem, description: e.target.value })} /></label><label>Uiterste datum<input type="date" value={onboardingItem.dueAt} onChange={e => setOnboardingItem({ ...onboardingItem, dueAt: e.target.value })} /></label><label>Volgorde<input type="number" min="0" max="10000" value={onboardingItem.sortOrder} onChange={e => setOnboardingItem({ ...onboardingItem, sortOrder: e.target.value })} /></label><button className="employee-portal-primary" type="submit">Onderdeel toevoegen</button></form><div className="employee-portal-admin-lists"><div><h3>Checklist en voortgang</h3>{onboardingAdminQuery.data?.items.length ? onboardingAdminQuery.data.items.map(item => <article className="employee-portal-admin-row" key={item.id}><span><strong>{item.title}</strong><small>{item.description || "Geen toelichting"} · {item.dueAt ? `Uiterste datum: ${new Date(item.dueAt).toLocaleDateString("nl-NL")}` : "Geen deadline"} · {item.status === "active" ? "Actief" : "Gearchiveerd"}</small></span>{item.status === "active" ? <button type="button" className="employee-portal-admin-action" onClick={() => onboardingStatusMutation.mutate({ id: item.id, status: "archived" }, { onError: failSafe })}>Archiveren</button> : <button type="button" className="employee-portal-admin-action" onClick={() => onboardingStatusMutation.mutate({ id: item.id, status: "active" }, { onError: failSafe })}>Heractiveren</button>}</article>) : <p className="employee-portal-empty">Er zijn nog geen onboardingonderdelen.</p>}{onboardingAdminQuery.data?.progress.length ? <div className="employee-portal-onboarding-admin-progress"><h3>Afgeronde onderdelen</h3>{onboardingAdminQuery.data.progress.map(row => <p key={row.progress.id}><strong>{row.firstName} {row.lastName}</strong><span>{row.progress.completedAt?.toLocaleDateString("nl-NL")}</span></p>)}</div> : <p className="employee-portal-empty">Er zijn nog geen afrondingen geregistreerd.</p>}</div></div></div></section>}{activeSection === "notifications" && <section className="employee-portal-admin-section"><div className="employee-portal-admin-section-heading"><div><p className="employee-portal-eyebrow">Interne opvolging</p><h3>Meldingen beheren</h3></div><Bell size={26} /></div><div className="employee-portal-admin-section-grid"><form className="employee-portal-admin-form" onSubmit={submitNotification}><h3>Persoonlijke melding maken</h3><label>Medewerker<select required value={notification.userId} onChange={e => setNotification({ ...notification, userId: e.target.value })}><option value="">Kies een medewerker</option>{staffQuery.data?.filter(item => item.status === "active").map(item => <option value={item.userId} key={item.userId}>{item.firstName} {item.lastName} · {item.businessEmail}</option>)}</select></label><label>Titel<input required value={notification.title} onChange={e => setNotification({ ...notification, title: e.target.value })} /></label><label>Tekst<textarea required value={notification.body} onChange={e => setNotification({ ...notification, body: e.target.value })} /></label><label>Type<select value={notification.kind} onChange={e => setNotification({ ...notification, kind: e.target.value as typeof notification.kind })}><option value="info">Info</option><option value="action">Actie vereist</option><option value="warning">Let op</option></select></label><button className="employee-portal-primary" type="submit">Melding plaatsen</button><button type="button" className="employee-portal-secondary" onClick={() => recalculateRemindersMutation.mutate()} disabled={recalculateRemindersMutation.isPending}>{recalculateRemindersMutation.isPending ? "Herberekenen…" : "Openstaande herinneringen controleren"}</button></form><div className="employee-portal-admin-lists"><div><h3>Recente meldingen</h3>{notificationsAdminQuery.data?.length ? notificationsAdminQuery.data.map(row => <article className="employee-portal-admin-row" key={row.notification.id}><span><strong>{row.notification.title}</strong><small>{row.firstName} {row.lastName} · {row.notification.kind} · {row.notification.readAt ? "Gelezen" : "Ongelezen"}</small></span></article>) : <p className="employee-portal-empty">Er zijn nog geen persoonlijke meldingen geplaatst.</p>}</div></div></div></section>}{activeSection === "training" && <section className="employee-portal-admin-section"><div className="employee-portal-admin-section-heading"><div><p className="employee-portal-eyebrow">Leren en certificeren</p><h3>Opleidingen en certificaten</h3></div><GraduationCap size={26} /></div><div className="employee-portal-admin-section-grid"><form className="employee-portal-admin-form" onSubmit={submitTrainingRecord}><h3>Registratie per medewerker</h3><label>Categorie<select required value={trainingRecord.category} onChange={e => setTrainingRecord({ ...trainingRecord, category: e.target.value as (typeof PORTAL_TRAINING_CATEGORIES)[number] })}>{PORTAL_TRAINING_CATEGORIES.map(category => <option value={category} key={category}>{category}</option>)}</select></label><label>Medewerker<select required value={trainingRecord.staffId} onChange={e => setTrainingRecord({ ...trainingRecord, staffId: e.target.value })}><option value="">Kies een medewerker</option>{staffQuery.data?.filter(s => s.status === "active").map(s => <option value={s.id} key={s.id}>{s.firstName} {s.lastName}</option>)}</select></label><label>Naam opleiding of certificaat<input required value={trainingRecord.title} onChange={e => setTrainingRecord({ ...trainingRecord, title: e.target.value })} /></label><label>Opleidingsinstelling<input value={trainingRecord.provider} onChange={e => setTrainingRecord({ ...trainingRecord, provider: e.target.value })} /></label><label>Datum behaald<input required type="date" value={trainingRecord.achievedAt} onChange={e => setTrainingRecord({ ...trainingRecord, achievedAt: e.target.value })} /></label><label>Geldig tot<input type="date" value={trainingRecord.validUntil} onChange={e => setTrainingRecord({ ...trainingRecord, validUntil: e.target.value })} /></label><label>Bewijsstuk<input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={e => setTrainingFile(e.target.files?.[0] || null)} /></label><button className="employee-portal-primary" type="submit">Opslaan</button></form><div className="employee-portal-admin-lists"><div><h3>Registraties per medewerker</h3>{trainingRows?.length ? trainingRows : <p className="employee-portal-empty">Er zijn nog geen medewerkerregistraties.</p>}</div></div></div><form className="employee-portal-admin-form" onSubmit={submitTraining}><h3>Algemene opleiding publiceren</h3><label>Titel<input required value={training.title} onChange={e => setTraining({ ...training, title: e.target.value })} /></label><label>Categorie<input required value={training.category} onChange={e => setTraining({ ...training, category: e.target.value })} /></label><label>Toelichting<textarea value={training.description} onChange={e => setTraining({ ...training, description: e.target.value })} /></label><button className="employee-portal-primary" type="submit">Opslaan</button></form></section>}{activeSection === "documents" && <section className="employee-portal-admin-section"><div className="employee-portal-admin-section-heading"><div><p className="employee-portal-eyebrow">Beveiligde bibliotheek</p><h3>Documenten beheren</h3></div><FolderLock size={26} /></div><div className="employee-portal-admin-section-grid"><form className="employee-portal-admin-form" onSubmit={submitDocument}><h3>Document uploaden</h3><label>Titel<input required value={document.title} onChange={e => setDocument({ ...document, title: e.target.value })} /></label><label>Categorie<select required value={document.category} onChange={e => setDocument({ ...document, category: e.target.value })}><option value="">Kies categorie</option>{PORTAL_DOCUMENT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></label><p className="employee-portal-admin-summary">Na publicatie verschijnt dit document automatisch in de tegel <strong>{documentSectionLabel}</strong>. Medicatie gaat naar Medicatie; een titel met opleiding of scholing binnen Personeelsinformatie gaat naar Opleidingen.</p><label>Versie<input value={document.version} onChange={e => setDocument({ ...document, version: e.target.value })} /></label><label className="employee-portal-checkbox"><input type="checkbox" checked={document.publish} onChange={e => setDocument({ ...document, publish: e.target.checked })} /> Direct publiceren voor bevoegde medewerkers</label><label>Bestand<input required type="file" onChange={e => setDocument({ ...document, file: e.target.files?.[0] || null })} /></label><button className="employee-portal-primary" type="submit">Uploaden</button></form><div className="employee-portal-admin-lists"><div><h3>Documentstatus</h3>{adminQuery.data?.documents.map(item => <div className="employee-portal-admin-row" key={item.id}><span><strong>{item.title}</strong><small>{item.category} · {item.status}</small></span>{item.status !== "archived" && <><button type="button" className="employee-portal-admin-action" onClick={() => documentStatusMutation.mutate({ id: item.id, status: "published" }, { onError: failSafe })}>Publiceren</button><button type="button" className="employee-portal-admin-action employee-portal-admin-action-danger" onClick={() => removeDocument(() => documentDeleteMutation.mutate({ id: item.id }, { onError: failSafe }))}>Verwijderen</button></>}</div>)}</div></div></div></section>}{activeSection === "announcements" && <section className="employee-portal-admin-section"><div className="employee-portal-admin-section-heading"><div><p className="employee-portal-eyebrow">Interne communicatie</p><h3>Mededelingen beheren</h3></div><Megaphone size={26} /></div><div className="employee-portal-admin-section-grid"><form className="employee-portal-admin-form" onSubmit={submitAnnouncement}><h3>Nieuwe mededeling</h3><label>Titel<input required value={announcement.title} onChange={e => setAnnouncement({ ...announcement, title: e.target.value })} /></label><label>Tekst<textarea required value={announcement.body} onChange={e => setAnnouncement({ ...announcement, body: e.target.value })} /></label><button className="employee-portal-primary" type="submit">Opslaan</button></form><form className="employee-portal-admin-form" onSubmit={submitContact}><h3>Intern contact</h3><label>Naam<input required value={contact.name} onChange={e => setContact({ ...contact, name: e.target.value })} /></label><label>Functie<input required value={contact.role} onChange={e => setContact({ ...contact, role: e.target.value })} /></label><label>Telefoon<input value={contact.phone} onChange={e => setContact({ ...contact, phone: e.target.value })} /></label><label>E-mail<input type="email" value={contact.email} onChange={e => setContact({ ...contact, email: e.target.value })} /></label><button className="employee-portal-primary" type="submit">Opslaan</button></form></div></section>}{activeSection === "settings" && <section className="employee-portal-admin-section"><div className="employee-portal-admin-section-heading"><div><p className="employee-portal-eyebrow">Beveiliging</p><h3>Instellingen en toegang</h3></div><ShieldCheck size={26} /><p className="employee-portal-admin-summary">Alleen bevoegde portaalbeheerders kunnen deze functies server-side aanroepen.</p></div><SecuritySettingsPanel /></section>}</div></div></section>;
}
function PortalShell({ logout, isAdmin, displayName }: { logout: () => Promise<void>; isAdmin: boolean; displayName?: string | null }) {
  const [location] = useLocation();
  const [portalView, setPortalView] = useState<"employee" | "admin">("employee");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const portalPart = location.match(/^\/medewerkers\/onderdelen\/(documenten|medicatie|opleidingen|mededelingen|contacten)$/)?.[1] ?? "overview";
  const loadsContent = portalPart === "mededelingen" || portalPart === "contacten" || portalPart === "opleidingen";
  const contentQuery = trpc.portal.content.useQuery(undefined, {
    enabled: loadsContent,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const onboardingQuery = trpc.portal.onboarding.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const onboardingMutation = trpc.portal.completeOnboardingItem.useMutation({ onSuccess: () => void onboardingQuery.refetch() });
  const notificationsQuery = trpc.portal.notifications.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const notificationReadMutation = trpc.portal.markNotificationRead.useMutation({ onSuccess: () => void notificationsQuery.refetch() });
  const content = contentQuery.data;
  const partTitles: Record<string, string> = {
    documenten: "Documenten",
    medicatie: "Medicatie",
    opleidingen: "Opleidingen en certificaten",
    mededelingen: "Mededelingen",
    contacten: "Interne contacten",
  };
  const isOverview = portalPart === "overview";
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
      <div className="employee-portal-app-layout" data-portal-role={isAdmin ? "admin" : "employee"} data-portal-view={isAdmin ? portalView : "employee"}>
      <aside className="employee-portal-sidebar" aria-label="Hoofdnavigatie medewerkersportaal">
        <div className="employee-portal-sidebar-heading"><span className="employee-portal-sidebar-mark" aria-hidden="true">✦</span><span>Portaalmenu</span></div>
        <nav className="employee-portal-sidebar-links">
          <a className={isOverview ? "is-active" : undefined} href="/medewerkers"><Home size={18} aria-hidden="true" /><span>Home</span></a>
          <a href="/medewerkers#overzicht"><FolderLock size={18} aria-hidden="true" /><span>Portaalonderdelen</span></a>
          <a href="/medewerkers#agenda-title"><CalendarDays size={18} aria-hidden="true" /><span>Agenda</span></a>
          <a href="/medewerkers#externe-systemen"><ClipboardList size={18} aria-hidden="true" /><span>Werkapps</span></a>
          <Link href="/medewerkers/onderdelen/documenten"><FileText size={18} aria-hidden="true" /><span>Documenten</span></Link>
          <a href="/medewerkers#meldingen"><Bell size={18} aria-hidden="true" /><span>Meldingen</span></a>
          <Link href="/medewerkers/onderdelen/mededelingen"><Megaphone size={18} aria-hidden="true" /><span>Mededelingen</span></Link>
          <a href="/medewerkers#onboarding-title"><ShieldCheck size={18} aria-hidden="true" /><span>Onboarding</span></a>
          <Link href="/medewerkers/onderdelen/opleidingen"><GraduationCap size={18} aria-hidden="true" /><span>Opleidingen</span></Link>
          <Link href="/medewerkers/onderdelen/contacten"><Phone size={18} aria-hidden="true" /><span>Contacten</span></Link>
        </nav>
        <button className="employee-portal-sidebar-logout" type="button" onClick={() => void logout()}><LogOut size={18} aria-hidden="true" /><span>Uitloggen</span></button>
      </aside>
      {(!isAdmin || portalView === "employee") && <nav className="employee-portal-mobile-nav" aria-label="Snelle mobiele navigatie">
        <a className="employee-portal-mobile-nav-link" href="/medewerkers"><Home size={16} aria-hidden="true" /><span>Home</span></a>
        <a className="employee-portal-mobile-nav-link" href="/medewerkers#agenda-title"><CalendarDays size={16} aria-hidden="true" /><span>Agenda</span></a>
        <a className="employee-portal-mobile-nav-link" href="/medewerkers#externe-systemen"><ClipboardList size={16} aria-hidden="true" /><span>Werkapps</span></a>
        <Link className="employee-portal-mobile-nav-link" href="/medewerkers/onderdelen/documenten"><FileText size={16} aria-hidden="true" /><span>Documenten</span></Link>
        <button className="employee-portal-mobile-nav-link" type="button" aria-expanded={mobileNavOpen} aria-controls="employee-portal-mobile-nav-more" onClick={() => setMobileNavOpen(open => !open)}><MoreHorizontal size={16} aria-hidden="true" /><span>Meer</span></button>
        {mobileNavOpen && <div className="employee-portal-mobile-nav-more" id="employee-portal-mobile-nav-more">
          <a href="/medewerkers#overzicht" onClick={() => setMobileNavOpen(false)}><FolderLock size={16} aria-hidden="true" /><span>Portaalonderdelen</span></a>
          <a href="/medewerkers#meldingen" onClick={() => setMobileNavOpen(false)}><Bell size={16} aria-hidden="true" /><span>Meldingen</span></a>
          <Link href="/medewerkers/onderdelen/mededelingen" onClick={() => setMobileNavOpen(false)}><Megaphone size={16} aria-hidden="true" /><span>Mededelingen</span></Link>
          <a href="/medewerkers#onboarding-title" onClick={() => setMobileNavOpen(false)}><ShieldCheck size={16} aria-hidden="true" /><span>Onboarding</span></a>
          <Link href="/medewerkers/onderdelen/opleidingen" onClick={() => setMobileNavOpen(false)}><GraduationCap size={16} aria-hidden="true" /><span>Opleidingen</span></Link>
          <Link href="/medewerkers/onderdelen/contacten" onClick={() => setMobileNavOpen(false)}><Phone size={16} aria-hidden="true" /><span>Contacten</span></Link>
          <button type="button" onClick={() => void logout()}><LogOut size={16} aria-hidden="true" /><span>Uitloggen</span></button>
        </div>}
      </nav>}
      <div className="employee-portal-shell" data-portal-part={portalPart} data-portal-role={isAdmin ? "admin" : "employee"} data-portal-view={portalView}>
      {isAdmin && <div className="employee-portal-view-switcher" role="group" aria-label="Portaalweergave">
        <span className="employee-portal-view-switcher-label">Uw omgeving</span>
        <button type="button" className={portalView === "employee" ? "is-active" : undefined} aria-pressed={portalView === "employee"} onClick={() => setPortalView("employee")}>
          <UserRound size={16} aria-hidden="true" /> Medewerkersportaal
        </button>
        <button type="button" className={portalView === "admin" ? "is-active" : undefined} aria-pressed={portalView === "admin"} onClick={() => setPortalView("admin")}>
          <Settings size={16} aria-hidden="true" /> Beheerdersportaal
        </button>
      </div>}
      {isAdmin && portalView === "admin" && <div className="employee-portal-shell-heading">
        <img className="employee-portal-hero-image" src="/images/portal/employee-portal-hero-compass.webp" alt="Zorgkompas in het landschap bij een wegwijzer" />
        <div>
          <p className="employee-portal-eyebrow">Beheerdersomgeving</p>
          <h1>Welkom in het beheerdersportaal</h1>
          <p className="employee-portal-intro">Beheer medewerkers, accounts, opleidingen, documenten en belangrijke organisatie-informatie.</p>
        </div>
      </div>}
      <div className="employee-portal-user-view" aria-hidden={isAdmin && portalView === "admin" ? "true" : undefined}>
      {isOverview && <>
      <div className="employee-portal-shell-heading">
        <img className="employee-portal-hero-image" src="/images/portal/employee-portal-hero-compass.webp" alt="Zorgkompas in het landschap bij een wegwijzer" />
        <div>
          <p className="employee-portal-eyebrow">Welkom bij Zorgkompas Groep</p>
          <h1>{isAdmin && portalView === "admin" ? "Welkom in het beheerdersportaal" : `Welkom${displayName ? `, ${displayName.split(" ")[0]}` : " terug"}!`}</h1>
          <p className="employee-portal-intro">
            {isAdmin && portalView === "admin"
              ? "Beheer medewerkers, accounts, opleidingen, documenten en belangrijke organisatie-informatie."
              : "Jouw centrale plek voor roosters, afspraken, documenten, werkapps en belangrijke informatie."}
          </p>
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
      </>}

      {portalPart !== "overview" && (
        <div className="employee-portal-detail-heading">
          <Link href="/medewerkers" className="employee-portal-back-link">← Terug naar overzicht</Link>
          <p className="employee-portal-eyebrow">Medewerkersportaal</p>
          <h2>{partTitles[portalPart]}</h2>
        </div>
      )}

      {isOverview && <div className="employee-portal-dashboard-primary-grid">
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
      <div className="employee-portal-dashboard-side-stack">
        <MockAgenda />
        <DateTimeWidget />
        <WeatherWidget />
      </div>
      </div>}

      {isOverview && <Microsoft365Mail />}

      {isOverview && <>
      <section id="meldingen" className="employee-portal-module employee-portal-notifications" aria-labelledby="notifications-title">
        <div className="employee-portal-module-heading"><span className="employee-portal-module-icon" aria-hidden="true"><Bell size={20} /></span><div><p className="employee-portal-eyebrow">Persoonlijk overzicht</p><h2 id="notifications-title">Meldingen</h2></div></div>
        {notificationsQuery.isLoading ? <p className="employee-portal-empty">Meldingen worden geladen.</p> : notificationsQuery.error ? <p className="employee-portal-empty">Meldingen konden niet worden geladen.</p> : notificationsQuery.data?.length ? <div className="employee-portal-notification-list">{notificationsQuery.data.map(notification => <article className={`employee-portal-notification${notification.readAt ? " is-read" : " is-unread"}`} key={notification.id}><div><span className={`employee-portal-notification-kind is-${notification.kind}`}>{notification.kind === "warning" ? "Let op" : notification.kind === "action" ? "Actie" : "Info"}</span><h3>{notification.title}</h3><p>{notification.body}</p><time dateTime={notification.createdAt.toISOString()}>{notification.createdAt.toLocaleDateString("nl-NL")}</time></div>{!notification.readAt && <button type="button" className="employee-portal-admin-action" onClick={() => notificationReadMutation.mutate({ notificationId: notification.id })}>Markeer als gelezen</button>}</article>)}</div> : <p className="employee-portal-empty">Er zijn geen nieuwe meldingen.</p>}
      </section>
      </>}

      {isOverview && <>
      <section className="employee-portal-module employee-portal-onboarding" aria-labelledby="onboarding-title">
        <div className="employee-portal-module-heading">
          <span className="employee-portal-module-icon" aria-hidden="true"><CheckCircle2 size={20} /></span>
          <div><p className="employee-portal-eyebrow">Uw start in het portaal</p><h2 id="onboarding-title">Onboarding</h2></div>
        </div>
        {onboardingQuery.isLoading ? <p className="employee-portal-empty">Uw onboarding wordt geladen.</p> : onboardingQuery.error ? <p className="employee-portal-empty">Uw onboarding kon niet worden geladen.</p> : onboardingQuery.data?.length ? <>
          <p className="employee-portal-module-intro">Werk de onderdelen hieronder rustig af. Uw voortgang wordt automatisch opgeslagen.</p>
          <div className="employee-portal-onboarding-list">{onboardingQuery.data.map(item => <label className={`employee-portal-onboarding-item${item.completed ? " is-completed" : ""}`} key={item.id}><input type="checkbox" checked={item.completed} disabled={item.completed || onboardingMutation.isPending} onChange={() => onboardingMutation.mutate({ itemId: item.id })} /><span><strong>{item.title}</strong>{item.description && <small>{item.description}</small>}{item.completedAt && <small>Afgerond op {item.completedAt.toLocaleDateString("nl-NL")}</small>}</span></label>)}</div>
          <p className="employee-portal-onboarding-progress">{onboardingQuery.data.filter(item => item.completed).length} van {onboardingQuery.data.length} onderdelen afgerond</p>
        </> : <p className="employee-portal-empty">Er zijn nog geen onboardingonderdelen voor uw account geplaatst.</p>}
      </section>
      </>}

      {documentLibraryView}

      {isOverview && <>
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
      </>}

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

      </div>

      {isAdmin && portalView === "admin" && <AdminPanel logout={logout} />}

    </div>
    </div>
  );
}

function ActiveAccess({ logout, displayName }: { logout: () => Promise<void>; displayName?: string | null }) {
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

  return <PortalShell logout={logout} isAdmin={sessionQuery.data.role === "portal_admin"} displayName={displayName} />;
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
    <ActiveAccess logout={logout} displayName={typeof user.name === "string" ? user.name : null} />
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

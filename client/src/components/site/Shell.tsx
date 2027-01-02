import {
  ArrowUpRight,
  ChevronDown,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Menu,
  Phone,
  X,
} from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { SiteLink as Link } from "./SiteLink";
import { site } from "../../content/site";
import { safeContactNote } from "../../content/contact";
import { contactChannels } from "../../content/contact-channels";
import { contactIcons } from "./Contact";
import { CookieSettingsLink } from "./CookieBanner";
import { woonlocaties } from "../../content/locations";
import { isNavigationActive, navigation } from "../../content/navigation";
import "./Footer.css";
import "./Header.css";
import "./LogoCompass.css";
import "./Responsive.css";

const preloadEmployeePortal = () => {
  void import("../../pages/EmployeePortal").catch(() => undefined);
};

const preloadHome = () => {
  void import("../../pages/Home").catch(() => undefined);
};

const SEASONAL_HEADER_END_TIME = new Date("2026-12-26T00:00:00+01:00").getTime();

export function Logo() {
  const [location, navigate] = useLocation();
  const [isCompassActive, setIsCompassActive] = useState(false);
  const [showSeasonalHeaderHat, setShowSeasonalHeaderHat] = useState(false);
  const navigationTimer = useRef<number | null>(null);

  useEffect(() => {
    setShowSeasonalHeaderHat(Date.now() < SEASONAL_HEADER_END_TIME);
  }, []);

  useEffect(() => {
    return () => {
      if (navigationTimer.current !== null) {
        window.clearTimeout(navigationTimer.current);
      }
    };
  }, []);

  const handleLogoClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey
    ) {
      return;
    }

    event.preventDefault();
    if (location === "/") {
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    }
    setIsCompassActive(true);
    if (navigationTimer.current !== null) {
      window.clearTimeout(navigationTimer.current);
    }

    navigationTimer.current = window.setTimeout(() => {
      setIsCompassActive(false);
      if (location !== "/") navigate("/");
    }, 240);
  };

  return (
    <Link
      href="/"
      className={`brand${isCompassActive ? " brand--compass-active" : ""}`}
      aria-label="Zorgkompas Groep — naar de homepage"
      onClick={handleLogoClick}
      onMouseEnter={location !== "/" ? preloadHome : undefined}
      onFocus={location !== "/" ? preloadHome : undefined}
      onPointerDown={location !== "/" ? preloadHome : undefined}
    >
      {isCompassActive && (
        <span className="brand-compass" aria-hidden="true">
          <span className="brand-compass__cardinal brand-compass__north">N</span>
          <span className="brand-compass__cardinal brand-compass__east">O</span>
          <span className="brand-compass__cardinal brand-compass__south">Z</span>
          <span className="brand-compass__cardinal brand-compass__west">W</span>
          <span className="brand-compass__ticks brand-compass__ticks--diagonal" />
          <span className="brand-compass__needle" />
          <span className="brand-compass__light" />
        </span>
      )}
      {showSeasonalHeaderHat && <span className="seasonal-header-hat" aria-hidden="true" />}
      <picture>
        <source
          srcSet="/official/zorgkompas-groep-logo-transparent.webp"
          type="image/webp"
        />
        <img
          src="/official/zorgkompas-groep-logo.jpg"
          width="148"
          height="83"
          loading="eager"
          decoding="async"
          alt="Zorgkompas Groep"
        />
      </picture>
    </Link>
  );
}

function dateKey(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

function dutchPublicHolidayKeys(year: number) {
  const holidays = new Set([
    dateKey(year, 1, 1),
    dateKey(year, 4, 27),
    dateKey(year, 5, 5),
    dateKey(year, 12, 25),
    dateKey(year, 12, 26),
  ]);
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  const easter = new Date(Date.UTC(year, month - 1, day));
  for (const offset of [-2, 0, 1, 39, 49, 50]) {
    const holiday = addDays(easter, offset);
    holidays.add(
      dateKey(holiday.getUTCFullYear(), holiday.getUTCMonth() + 1, holiday.getUTCDate())
    );
  }
  return holidays;
}

function isOutsideOfficeHours(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Amsterdam",
    weekday: "short",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  const year = Number(values.year);
  const localDate = dateKey(year, Number(values.month), Number(values.day));
  const holiday = dutchPublicHolidayKeys(year).has(localDate);
  const weekend = values.weekday === "Sat" || values.weekday === "Sun";
  const hour = Number(values.hour ?? 0);
  return holiday || weekend || hour < 9 || hour >= 17;
}

export function EmergencyContactButton({ className = "" }: { className?: string }) {
  const [available, setAvailable] = useState(false);
  const [open, setOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const controlRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const panelId = `emergency-contact-panel-${className.includes("tools") ? "tools" : "header"}`;

  const closePopover = () => {
    if (!open || isClosing) return;
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
      setIsClosing(false);
    }, 180);
  };

  useEffect(() => {
    const update = () => setAvailable(isOutsideOfficeHours());
    update();
    const timer = window.setInterval(update, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!controlRef.current?.contains(event.target as Node)) closePopover();
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePopover();
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open, isClosing]);

  return (
    <div
      ref={controlRef}
      className={`emergency-contact-control${className ? ` ${className}` : ""}${available ? "" : " is-pending"}`}
      data-emergency-contact={available ? "active" : "pending"}
      aria-hidden={!available}
    >
      {available && (
        <>
          <button
            type="button"
            className="emergency-contact-button"
            aria-label="Open crisisinformatie"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => {
              if (open) {
                closePopover();
              } else {
                setIsClosing(false);
                setOpen(true);
              }
            }}
          >
            <Phone size={20} strokeWidth={1.8} aria-hidden="true" />
          </button>
          {open && (
            <section
              id={panelId}
              className={`emergency-contact-popover${isClosing ? " is-closing" : ""}`}
              role="dialog"
              aria-label="Crisis?"
              data-open="true"
            >
              <button
                type="button"
                className="emergency-contact-close"
                aria-label="Crisisvenster sluiten"
                onClick={closePopover}
              >
                <X size={17} aria-hidden="true" />
              </button>
              <h2>
                <span className="emergency-contact-mini-compass" aria-hidden="true">
                  <span className="emergency-contact-mini-compass-ring" />
                  <span className="emergency-contact-mini-compass-needle" />
                  <span className="emergency-contact-mini-compass-center" />
                </span>
                <span>Crisis?</span>
              </h2>
              <p className="emergency-contact-lead">Met spoed een plek nodig voor een jongere?</p>
              <p>Bent u verwijzer? Zorgkompas Groep denkt graag met u mee.</p>
              <a className="emergency-contact-call" href="tel:0600000000">
                <Phone size={23} strokeWidth={2.4} aria-hidden="true" />
                <span>Bel direct</span>
              </a>
            </section>
          )}
        </>
      )}
    </div>
  );
}

export function Header() {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const pendingMainFocus = useRef<number | null>(null);
  const cancelMainFocus = () => {
    if (pendingMainFocus.current !== null) {
      cancelAnimationFrame(pendingMainFocus.current);
      pendingMainFocus.current = null;
    }
  };
  const closeNavigation = () => {
    setOpen(false);
    setActiveGroup(null);
    if (headerRef.current) delete headerRef.current.dataset.hoverGroup;
  };
  const setScrollHidden = (hidden: boolean) => {
    headerRef.current?.classList.toggle("is-scroll-hidden", hidden);
  };

  const handleNavigationClick = (
    event: React.MouseEvent<HTMLAnchorElement>
  ) => {
    cancelMainFocus();
    closeNavigation();
    if (
      !open ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey ||
      (event.currentTarget.target && event.currentTarget.target !== "_self") ||
      !document.getElementById("menu-toggle")?.getClientRects().length
    )
      return;

    const destination = new URL(event.currentTarget.href, window.location.href);
    // Leave all real route, query and fragment navigation to useRouteFocus.
    if (destination.href !== window.location.href || destination.hash) return;

    event.preventDefault();
    pendingMainFocus.current = requestAnimationFrame(() => {
      pendingMainFocus.current = null;
      if (window.location.href === destination.href) {
        document.getElementById("main-content")?.focus({ preventScroll: true });
      }
    });
  };

  useEffect(() => {
    setOpen(false);
    setActiveGroup(null);
    setScrollHidden(false);
    if (headerRef.current) headerRef.current.dataset.lastScrollY = String(window.scrollY);
    return cancelMainFocus;
  }, [location]);

  useEffect(() => {
    // Keep the homepage header stable; auto-hide is most useful on longer subpages.
    if (location === "/") return;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const previousScrollY = Number(headerRef.current?.dataset.lastScrollY ?? currentScrollY);
      const scrollDelta = currentScrollY - previousScrollY;
      if (headerRef.current) headerRef.current.dataset.lastScrollY = String(currentScrollY);

      if (currentScrollY <= 8 || open || activeGroup) {
        setScrollHidden(false);
      } else if (scrollDelta > 8) {
        setScrollHidden(true);
      } else if (scrollDelta < -8) {
        setScrollHidden(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [location, open, activeGroup]);

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (headerRef.current) delete headerRef.current.dataset.hoverGroup;
        if (activeGroup) {
          setActiveGroup(null);
          document.getElementById(`nav-trigger-${activeGroup}`)?.focus();
        } else {
          setOpen(false);
          document.getElementById("menu-toggle")?.focus();
        }
      }
    };
    const closeOutside = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setActiveGroup(null);
      }
    };
    if (open || activeGroup) {
      document.addEventListener("keydown", close);
      document.addEventListener("pointerdown", closeOutside);
    }
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", closeOutside);
    };
  }, [open, activeGroup]);

  const focusSubmenu = (id: string, last = false) => {
    setActiveGroup(id);
    requestAnimationFrame(() => {
      const links = document
        .getElementById(`nav-submenu-${id}`)
        ?.querySelectorAll<HTMLAnchorElement>("a");
      if (links?.length) links[last ? links.length - 1 : 0].focus();
    });
  };

  return (
    <header
      className="site-header"
      ref={headerRef}
      onPointerEnter={() => setScrollHidden(false)}
      onFocusCapture={() => setScrollHidden(false)}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          closeNavigation();
        }
      }}
    >
      <a className="skip-link" href="#main-content">
        Ga naar de inhoud
      </a>
      <div className="container header-inner">
        <Logo />
        <button
          id="menu-toggle"
          className="menu-toggle"
          type="button"
          onClick={() => {
            setOpen(!open);
            setActiveGroup(null);
          }}
          aria-expanded={open}
          aria-controls="main-navigation"
          aria-label={open ? "Menu sluiten" : "Menu openen"}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
        <nav
          id="main-navigation"
          className={`main-nav${open ? " is-open" : ""}`}
          aria-label="Hoofdnavigatie"
        >
          {navigation.map(item => {
            const active = isNavigationActive(item, location);
            if (!item.children?.length) {
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={handleNavigationClick}
                  className={`nav-link${active ? " is-active" : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            }
            const expanded = activeGroup === item.id;
            return (
              <div
                key={item.id}
                className={`nav-item${expanded ? " is-open" : ""}`}
                onPointerEnter={event => {
                  if (event.pointerType === "mouse") {
                    if (headerRef.current) {
                      headerRef.current.dataset.hoverGroup = item.id;
                    }
                    setActiveGroup(item.id);
                  }
                }}
                onPointerLeave={event => {
                  if (event.pointerType === "mouse" && expanded) {
                    const submenu = document.getElementById(
                      `nav-submenu-${item.id}`
                    );
                    if (submenu?.contains(document.activeElement)) {
                      document
                        .getElementById(`nav-trigger-${item.id}`)
                        ?.focus();
                    }
                    if (headerRef.current) {
                      delete headerRef.current.dataset.hoverGroup;
                    }
                    setActiveGroup(null);
                  }
                }}
                onBlur={event => {
                  if (
                    !event.currentTarget.contains(
                      event.relatedTarget as Node | null
                    )
                  ) {
                    setActiveGroup(current =>
                      current === item.id ? null : current
                    );
                  }
                }}
              >
                <button
                  id={`nav-trigger-${item.id}`}
                  type="button"
                  className={`nav-link nav-trigger${active ? " is-active" : ""}`}
                  aria-expanded={expanded}
                  aria-controls={`nav-submenu-${item.id}`}
                  onClick={() => {
                    if (
                      expanded &&
                      headerRef.current?.dataset.hoverGroup === item.id
                    ) {
                      delete headerRef.current.dataset.hoverGroup;
                      return;
                    }
                    if (headerRef.current) {
                      delete headerRef.current.dataset.hoverGroup;
                    }
                    setActiveGroup(expanded ? null : item.id);
                  }}
                  onKeyDown={event => {
                    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                      event.preventDefault();
                      focusSubmenu(item.id, event.key === "ArrowUp");
                    }
                  }}
                >
                  <span>{item.label}</span>
                  <ChevronDown size={14} aria-hidden="true" />
                </button>
                <ul
                  id={`nav-submenu-${item.id}`}
                  className="nav-submenu"
                  hidden={!expanded}
                  onKeyDown={event => {
                    if (
                      !["ArrowDown", "ArrowUp", "Home", "End"].includes(
                        event.key
                      )
                    )
                      return;
                    const links = Array.from(
                      event.currentTarget.querySelectorAll<HTMLAnchorElement>(
                        "a"
                      )
                    );
                    const index = links.indexOf(
                      document.activeElement as HTMLAnchorElement
                    );
                    if (index < 0) return;
                    event.preventDefault();
                    const next =
                      event.key === "Home"
                        ? 0
                        : event.key === "End"
                          ? links.length - 1
                          : (index +
                              (event.key === "ArrowDown" ? 1 : -1) +
                              links.length) %
                            links.length;
                    links[next]?.focus();
                  }}
                >
                  {item.children.map(child => {
                    const current =
                      !child.href.includes("#") && location === child.href;
                    const props = {
                      href: child.href,
                      className: `nav-sublink${current ? " is-active" : ""}`,
                      "aria-current": current ? ("page" as const) : undefined,
                      onClick: handleNavigationClick,
                    };
                    const content = (
                      <>
                        {child.label}
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </>
                    );
                    return (
                      <li key={child.href}>
                        <Link {...props}>{content}</Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
          <Link
            href="/medewerkers"
            onClick={handleNavigationClick}
            onMouseEnter={preloadEmployeePortal}
            onFocus={preloadEmployeePortal}
            onPointerDown={preloadEmployeePortal}
            className={`nav-link nav-portal-link${location === "/medewerkers" ? " is-active" : ""}`}
            aria-current={location === "/medewerkers" ? "page" : undefined}
          >
            Medewerkersportaal
          </Link>
        </nav>
        {location === "/" && (
          <EmergencyContactButton className="emergency-contact-control--header" />
        )}
      </div>
    </header>
  );
}

const qualityLogos = [
  {
    id: "skj",
    name: "SKJ",
    label: "SKJ-geregistreerde medewerkers",
    alt: "SKJ Kwaliteitsregister Jeugd",
    href: "https://skjeugd.nl/",
  },
  {
    id: "big",
    name: "BIG-register",
    label: "GZ-psycholoog (BIG-geregistreerd)",
    alt: "BIG-register",
    href: "https://www.bigregister.nl/",
  },
  {
    id: "jeugdstem",
    name: "Jeugdstem",
    label: "Onafhankelijke vertrouwenspersonen (088 555 1000)",
    alt: "JeugdStem vertrouwenspersonen",
    href: "https://jeugdstem.nl/",
  },
  {
    id: "hkz",
    name: "HKZ",
    label: "Kwaliteitsnormen",
    alt: "HKZ Zorg & Welzijn",
    href: "https://www.hkz.nl/",
  },
  {
    id: "sbb",
    name: "SBB",
    label: "Leren in de praktijk",
    alt: "SBB",
    href: "https://www.s-bb.nl/",
  },
  {
    id: "klachtenportaal",
    name: "Klachtenportaal Zorg",
    label: "Klachtenondersteuning",
    alt: "Klachtenportaal Zorg",
    href: "https://klachtenportaalzorg.nl/",
  },
] as const;

export function QualitySection() {
  return (
    <section className="quality-section" aria-labelledby="quality-heading">
      <div className="container">
        <div className="quality-heading">
          <div>
            <span className="eyebrow">Vertrouwen & duidelijkheid</span>
            <h2 id="quality-heading">
              Deskundigheid, registratie & ondersteuning
            </h2>
          </div>
          <div className="quality-heading-links">
            <Link href="/ons-team" className="text-link">
              Ons team & registraties{" "}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            <Link href="/ons-team" className="text-link">
              Ons team & deskundigheid{" "}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="quality-grid">
          {qualityLogos.map(logo => (
            <a
              key={logo.id}
              className={`quality-card quality-${logo.id}`}
              href={logo.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${logo.name} — ${logo.label} — externe website openen`}
            >
              <div className="quality-image">
                <img
                  src={`/official/quality/clean/${logo.id}.webp`}
                  alt={logo.alt}
                  loading="lazy"
                />
              </div>
              <span className="quality-name">{logo.name}</span>
              <span className="quality-label">{logo.label}</span>
              <ArrowUpRight
                className="quality-arrow"
                size={15}
                aria-hidden="true"
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FooterLinkGroup({
  id,
  title,
  className = "",
  children,
}: {
  id: string;
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={`footer-links footer-link-group${className ? ` ${className}` : ""}${expanded ? " is-open" : ""}`}
    >
      <h2>
        <span className="footer-group-title">{title}</span>
        <button
          className="footer-group-toggle"
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded(current => !current)}
        >
          {title}
          <ChevronDown size={18} aria-hidden="true" />
        </button>
      </h2>
      <div className="footer-link-list" id={id}>
        {children}
      </div>
    </div>
  );
}

export function Footer() {
  return (
    <>
      <QualitySection />
      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Logo />
            <p className="footer-slogan">
              Zorg met richting,
              <br />
              samen voor jongeren.
            </p>
            <a
              className="linkedin-link"
              href={site.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Volg ons op LinkedIn — externe website"
            >
              <Linkedin size={18} aria-hidden="true" />
              <span>Volg ons op LinkedIn</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
          <FooterLinkGroup
            id="footer-contact-links"
            title="Contact"
            className="footer-contact"
          >
            {contactChannels.map(channel => {
              const Icon = contactIcons[channel.id];
              return (
                <a
                  key={channel.id}
                  className={`footer-${channel.id}`}
                  href={channel.href}
                  data-contact-channel={channel.id}
                  target={channel.external ? "_blank" : undefined}
                  rel={channel.external ? "noopener noreferrer" : undefined}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>
                    <strong>{channel.label}</strong>
                    {channel.id !== "whatsapp" && (
                      <small>{channel.detail}</small>
                    )}
                  </span>
                </a>
              );
            })}
            <address className="footer-address">
              <a
                className="footer-address-link"
                href={site.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${site.address}, ${site.postalCode} ${site.city} — openen in Google Maps`}
              >
                <MapPin size={18} aria-hidden="true" />
                <span>
                  <strong>{site.address}</strong>
                  <small>
                    {site.postalCode} {site.city}
                  </small>
                </span>
              </a>
            </address>
            <p className="footer-visit">Bezoek op afspraak</p>
            <p className="footer-contact-note">{safeContactNote}</p>
          </FooterLinkGroup>
          <FooterLinkGroup id="footer-discover-links" title="Ontdek Zorgkompas">
            <Link href="/zorg-en-begeleiding">Onze begeleiding</Link>
            <Link href="/werkwijze">Onze werkwijze</Link>
            <Link href="/een-dag-bij-zorgkompas">Een dag bij Zorgkompas</Link>
            <Link href="/mijn-verhaal">Mijn verhaal</Link>
            <Link href="/over-ons">Over ons</Link>
            <Link href="/ons-team">Ons team & deskundigheid</Link>
            <Link href="/locaties">Onze woonlocaties</Link>
            {woonlocaties.map(location => (
              <Link key={location.id} href={location.href}>
                {location.name} – {location.city}
              </Link>
            ))}
            <Link href="/werken-bij">Vacatures</Link>
            <Link href="/werken-bij#stages">Stages</Link>
          </FooterLinkGroup>
          <FooterLinkGroup id="footer-audience-links" title="Voor jou & voor u">
            <Link href="/voor-jongeren">Voor jongeren</Link>
            <Link href="/voor-ouders">Voor ouders & naasten</Link>
            <Link href="/voor-verwijzers">Verwijzers & gemeenten</Link>
            <Link href="/18-jaar-en-dan">18 jaar en dan?</Link>
            <Link href="/kennisplein">Kennisplein</Link>
            <Link href="/aanmelden">Aanmelden</Link>
          </FooterLinkGroup>
        </div>
        <div className="footer-bottom">
          <div className="container footer-details">
            <div className="footer-identifiers">
              <span>KvK {site.kvk}</span>
              <span>AGB {site.agb}</span>
            </div>
            <div className="footer-legal">
              <span>
                © {new Date().getFullYear()} {site.name}
              </span>
              <nav aria-label="Juridische informatie">
                <Link href="/privacy">Privacyverklaring</Link>
                <Link href="/klachten">Klachtenregeling</Link>
                <Link href="/toegankelijkheid">Toegankelijkheid</Link>
                <CookieSettingsLink />
              </nav>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

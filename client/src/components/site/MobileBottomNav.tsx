import { HeartHandshake, Home, MapPin, Phone } from "lucide-react";
import React from "react";
import { Link, useLocation } from "wouter";
import "./MobileExperience.css";

type MobileNavItem = {
  href: string;
  label: string;
  match: (path: string) => boolean;
  Icon: typeof Home;
};

const items: MobileNavItem[] = [
  {
    href: "/",
    label: "Home",
    match: path => path === "/",
    Icon: Home,
  },
  {
    href: "/zorg-en-begeleiding",
    label: "Begeleiding",
    match: path =>
      [
        "/zorg-en-begeleiding",
        "/24-uursbegeleiding",
        "/ambulante-begeleiding",
        "/wonen-en-studios",
      ].includes(path),
    Icon: HeartHandshake,
  },
  {
    href: "/locaties",
    label: "Locaties",
    match: path => path === "/locaties" || path.startsWith("/locaties/"),
    Icon: MapPin,
  },
  {
    href: "/contact",
    label: "Contact",
    match: path => path === "/contact" || path === "/aanmelden",
    Icon: Phone,
  },
];

export function MobileBottomNav() {
  const [location] = useLocation();

  return (
    <nav className="zk-mobile-bottom-nav" aria-label="Snelle mobiele navigatie">
      {items.map(({ href, label, match, Icon }) => {
        const active = match(location);
        return (
          <Link
            key={href}
            href={href}
            className={`zk-mobile-bottom-nav__link${active ? " is-active" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={19} strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

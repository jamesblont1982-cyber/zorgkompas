import React, { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import {
  ArrowLeft,
  ArrowUpRight,
  UserRound,
  UsersRound,
  ClipboardList,
  House,
  HandHeart,
  Compass,
  MessageCircle,
  MessagesSquare,
  ListChecks,
  Sprout,
} from "lucide-react";
import {
  helpAudiences,
  helpOptions,
  helpGuide,
  admissionSteps,
  admissionRoute,
  journeyLinks,
  journeyLinkVariants,
  type HelpAudience,
} from "../../content/user-journey";
import "./UserJourney.css";

const journeyIcons = {
  person: UserRound,
  family: UsersRound,
  professional: ClipboardList,
  home: House,
  support: HandHeart,
  compass: Compass,
  contact: MessageCircle,
  conversation: MessagesSquare,
  agreements: ListChecks,
  start: Sprout,
};

export function HelpGuide() {
  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState<HelpAudience | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef<HelpAudience | null>(null);
  const choices = useRef<
    Partial<Record<HelpAudience, HTMLButtonElement | null>>
  >({});
  const audience = helpAudiences.find(role => role.id === selected);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (selected) heading.current?.focus({ preventScroll: true });
    else if (previous.current)
      choices.current[previous.current]?.focus({ preventScroll: true });
  }, [selected]);

  return (
    <section
      id="voor-wie"
      className="zk-help-guide"
      aria-labelledby="help-guide-title"
    >
      <div className="container">
        <div className="zk-journey-heading">
          <div>
            <span className="eyebrow">Een duidelijke ingang</span>
            <h2 id="help-guide-title">{helpGuide.title}</h2>
          </div>
          <p>{helpGuide.intro}</p>
        </div>
        <div className="zk-help-panel">
          <ol
            className="zk-help-progress sr-only"
            aria-label="Twee stappen naar informatie"
          >
            <li aria-current={!selected ? "step" : undefined}>
              <span>1</span>Jouw situatie
            </li>
            <li aria-current={selected ? "step" : undefined}>
              <span>2</span>Jouw vraag
            </li>
          </ol>
          {!audience ? (
            <div className="zk-help-state">
              <h3 className="sr-only">{helpGuide.firstStep}</h3>
              <div className="zk-help-audiences">
                {helpAudiences.map(role => {
                  const Icon = journeyIcons[role.icon];
                  return (
                    <button
                      type="button"
                      className="zk-help-choice"
                      key={role.id}
                      ref={element => {
                        choices.current[role.id] = element;
                      }}
                      disabled={!ready}
                      onClick={() => {
                        previous.current = role.id;
                        setSelected(role.id);
                      }}
                    >
                      <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
                      <span>{role.label}</span>
                      <ArrowUpRight size={18} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="zk-help-state" id="help-guide-options">
              <div className="zk-help-selected">
                <span>{audience.shortLabel}</span>
                <button type="button" onClick={() => setSelected(null)}>
                  <ArrowLeft size={17} aria-hidden="true" />
                  {helpGuide.back}
                </button>
              </div>
              <h3 ref={heading} tabIndex={-1}>
                {helpGuide.secondStep}{" "}
                <span className="sr-only">{audience.shortLabel}</span>
              </h3>
              <nav
                className="zk-help-options"
                aria-label={`Informatie ${audience.shortLabel.toLowerCase()}`}
              >
                {helpOptions.map(option => {
                  const Icon = journeyIcons[option.icon];
                  return (
                    <Link
                      key={option.id}
                      href={option.href}
                      className="zk-help-option"
                    >
                      <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
                      <div>
                        <strong>{option.title}</strong>
                        <p>{option.text}</p>
                      </div>
                      <ArrowUpRight size={18} aria-hidden="true" />
                    </Link>
                  );
                })}
              </nav>
              <div className="zk-help-next">
                <Link href={audience.href} className="text-link">
                  {audience.detailLabel}
                  <ArrowUpRight size={17} aria-hidden="true" />
                </Link>
                <Link href="/contact" className="button button-dark">
                  {helpGuide.contactLabel}
                  <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}
          <noscript>
            <div className="zk-help-fallback">
              <p>{helpGuide.fallback}</p>
              <nav aria-label="Direct naar doelgroepinformatie">
                {helpAudiences.map(role => (
                  <a key={role.id} href={role.href}>
                    {role.shortLabel}
                  </a>
                ))}
              </nav>
            </div>
          </noscript>
          <p className="zk-help-privacy">{helpGuide.privacy}</p>
        </div>
      </div>
    </section>
  );
}

export function AdmissionRoute() {
  return (
    <section
      className="zk-admission-route"
      aria-labelledby="admission-route-title"
    >
      <div className="zk-journey-heading">
        <div>
          <span className="eyebrow">De eerste stap</span>
          <h2 id="admission-route-title">{admissionRoute.title}</h2>
        </div>
        <p>{admissionRoute.intro}</p>
      </div>
      <ol className="zk-admission-steps" role="list">
        {admissionSteps.map((step, index) => {
          const Icon = journeyIcons[step.icon];
          return (
            <li key={step.id} id={`aanmeldstap-${step.id}`}>
              <div className="zk-admission-marker" aria-hidden="true">
                <Icon size={23} strokeWidth={1.5} />
                <span>{index + 1}</span>
              </div>
              <div className="zk-admission-copy">
                <h3>
                  <span className="sr-only">Stap {index + 1}: </span>
                  {step.title}
                </h3>
                <p>{step.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="zk-admission-next">
        <p>{admissionRoute.boundary}</p>
        <div>
          <Link href="/contact" className="button button-dark">
            {admissionRoute.contactLabel}
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <Link
            href="/informatie-documenten#zorgkompas-documenten"
            className="text-link"
          >
            Bekijk de aanmeldfactsheet en documenten
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function JourneyLinks({
  mode = "formal",
}: {
  mode?: "youth" | "formal";
}) {
  const copy = journeyLinkVariants[mode];
  return (
    <aside className="zk-journey-links" aria-labelledby="journey-links-title">
      <div>
        <h2 id="journey-links-title">{copy.title}</h2>
        <p>{copy.text}</p>
      </div>
      <nav aria-label="Hulpwijzer en aanmelden">
        <Link href="/#voor-wie" className="text-link">
          {journeyLinks.guideLabel}
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
        <Link href="/aanmelden" className="text-link">
          {journeyLinks.admissionLabel}
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </nav>
    </aside>
  );
}

import React, { useEffect, useId, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  Compass,
  MessageCircle,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import { useLocation } from "wouter";
import {
  ASSISTANT_LANGUAGES,
  assistantUiCopy,
  type AssistantLanguage,
  type AssistantLink,
  type StarterChoice,
} from "./assistantUiCopy";
import {
  answerAssistantQuestion,
  type AssistantResponseKind,
  type AudienceContext,
} from "./assistantEngine";
import "./ZorgkompasAssistant.css";

interface ChatMessage {
  id: string;
  role: "user" | "bot";
  text: string;
  kind?: AssistantResponseKind;
  links?: AssistantLink[];
  suggestions?: string[];
}

type AssistantTab = "chat" | "guide";

const STORAGE_KEY = "zorgkompas-assistant-session-v1";

interface PersistedSession {
  language: AssistantLanguage;
  tab: AssistantTab;
  audience: AudienceContext;
  messages: ChatMessage[];
}

function readPersistedSession(): PersistedSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedSession>;
    const language = ASSISTANT_LANGUAGES.includes(
      parsed.language as AssistantLanguage
    )
      ? (parsed.language as AssistantLanguage)
      : "nl";
    const tab: AssistantTab = parsed.tab === "guide" ? "guide" : "chat";
    const audience: AudienceContext =
      parsed.audience === "jongeren" ||
      parsed.audience === "ouders" ||
      parsed.audience === "verwijzers"
        ? parsed.audience
        : null;
    const messages = Array.isArray(parsed.messages)
      ? parsed.messages.filter(
          (m): m is ChatMessage =>
            Boolean(m) &&
            typeof m.id === "string" &&
            (m.role === "user" || m.role === "bot") &&
            typeof m.text === "string"
        )
      : [];
    return { language, tab, audience, messages };
  } catch {
    return null;
  }
}

function renderInlineBold(text: string): React.ReactNode[] {
  const segments = text.split(/(\*\*[^*]+\*\*)/g);
  return segments.map((segment, index) => {
    if (segment.startsWith("**") && segment.endsWith("**") && segment.length > 4) {
      return <strong key={index}>{segment.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={index}>{segment}</React.Fragment>;
  });
}

function FormattedMessageText({ text }: { text: string }) {
  const blocks = text.split(/\n\n+/);
  return (
    <>
      {blocks.map((block, blockIdx) => {
        const lines = block.split("\n").filter(line => line.trim().length > 0);
        const isBulletBlock =
          lines.length > 0 && lines.every(line => line.trim().startsWith("• "));
        if (isBulletBlock) {
          return (
            <ul key={blockIdx} className="zk-assistant-list">
              {lines.map((line, lineIdx) => (
                <li key={lineIdx}>{renderInlineBold(line.trim().slice(2))}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={blockIdx}>
            {lines.map((line, lineIdx) => (
              <React.Fragment key={lineIdx}>
                {lineIdx > 0 && <br />}
                {renderInlineBold(line)}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </>
  );
}

function starterChoiceToAudience(choiceId: string): AudienceContext {
  if (choiceId === "jongere") return "jongeren";
  if (choiceId === "ouder") return "ouders";
  if (choiceId === "verwijzer") return "verwijzers";
  return null;
}

function starterChoiceSuggestions(
  choiceId: string,
  lang: AssistantLanguage
): string[] | undefined {
  if (lang !== "nl") return undefined;
  const map: Record<string, string[]> = {
    jongere: [
      "Hoe ziet een dag bij Zorgkompas eruit?",
      "Heeft een jongere een eigen kamer?",
      "Wat gebeurt er als een jongere 18 wordt?",
    ],
    ouder: [
      "Wat is het verschil tussen De Linde en De Eik?",
      "Is er 's nachts begeleiding aanwezig?",
      "Hoe kan ik mijn kind aanmelden?",
    ],
    verwijzer: [
      "Welke deskundigheid hebben jullie in huis?",
      "Is er 's nachts begeleiding aanwezig?",
      "Waar vind ik de aanmeldfactsheet?",
    ],
    locaties: [
      "Wat is het verschil tussen De Linde en De Eik?",
      "Heeft een jongere een eigen kamer?",
    ],
    aanmelden: [
      "Kan ik zonder verwijzing al contact opnemen?",
      "Wat kan ik voorbereiden voor een kennismaking?",
    ],
  };
  return map[choiceId];
}

export function ZorgkompasAssistant() {
  const [, navigate] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState<AssistantLanguage>("nl");
  const [activeTab, setActiveTab] = useState<AssistantTab>("chat");
  const [audience, setAudience] = useState<AudienceContext>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [launcherCollapsed, setLauncherCollapsed] = useState(false);

  const panelId = useId();
  const titleId = useId();
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const typingTimerRef = useRef<number | null>(null);
  const launcherPointerStartRef = useRef<number | null>(null);
  const suppressLauncherClickRef = useRef(false);

  const copy = assistantUiCopy[language];

  useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  // Hydrate session state only on the client so SSR remains deterministic
  useEffect(() => {
    const saved = readPersistedSession();
    if (saved) {
      setLanguage(saved.language);
      setActiveTab(saved.tab);
      setAudience(saved.audience);
      setMessages(saved.messages);
    }
    setHydrated(true);
  }, []);

  // Persist session state across route navigations
  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    try {
      const payload: PersistedSession = {
        language,
        tab: activeTab,
        audience,
        messages,
      };
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }, [hydrated, language, activeTab, audience, messages]);

  // Escape closes dialog and restores focus to launcher
  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Keep the latest question visible so long answers do not appear detached from it
  useEffect(() => {
    if (!isOpen) return;
    const container = bodyRef.current;
    if (!container) return;
    if (activeTab === "chat" && messages.length > 0) {
      const userMessages = container.querySelectorAll<HTMLElement>(
        ".zk-assistant-msg--user"
      );
      const latestQuestion = userMessages[userMessages.length - 1];
      if (latestQuestion) {
        requestAnimationFrame(() => {
          latestQuestion.scrollIntoView({ block: "start", behavior: "auto" });
        });
      }
    } else {
      container.scrollTop = 0;
    }
  }, [isOpen, activeTab, messages]);

  const handleClose = () => {
    setIsOpen(false);
    launcherRef.current?.focus();
  };

  const handleLauncherPointerDown = (
    event: React.PointerEvent<HTMLButtonElement>
  ) => {
    if (isOpen || typeof window === "undefined") return;
    if (window.matchMedia("(max-width: 1024px)").matches) {
      launcherPointerStartRef.current = event.clientX;
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
  };

  const handleLauncherPointerUp = (
    event: React.PointerEvent<HTMLButtonElement>
  ) => {
    const startX = launcherPointerStartRef.current;
    launcherPointerStartRef.current = null;
    if (startX === null) return;

    const distance = event.clientX - startX;
    if (Math.abs(distance) < 48) return;

    suppressLauncherClickRef.current = true;
    // Een veeg naar links of rechts wisselt tussen compacte en volledige vorm.
    setLauncherCollapsed(prev => !prev);
  };

  const handleReset = () => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    setIsTyping(false);
    setMessages([]);
    setAudience(null);
    setDraft("");
    setActiveTab("chat");
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
  };

  const isExternalOrFileLink = (href: string) =>
    href.startsWith("http") ||
    href.startsWith("tel:") ||
    href.startsWith("mailto:") ||
    href.endsWith(".pdf");

  const handleNavigateLink = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (isExternalOrFileLink(href)) {
      return;
    }
    event.preventDefault();
    const [pathname, hash] = href.split("#");
    navigate(pathname || "/");
    if (hash) {
      window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    if (window.matchMedia("(max-width: 640px)").matches) {
      setIsOpen(false);
    }
  };

  const handleStarterChoice = (choice: StarterChoice) => {
    if (isTyping) return;
    const stamp = Date.now();
    const nextAudience = starterChoiceToAudience(choice.id);
    if (nextAudience) {
      setAudience(nextAudience);
    }
    setActiveTab("chat");
    setMessages(prev => [
      ...prev,
      {
        id: `u-${stamp}`,
        role: "user",
        text: choice.label,
      },
    ]);
    setIsTyping(true);
    const typingDelay = Math.min(
      1500,
      Math.max(650, 420 + choice.previewReply.length * 5)
    );
    typingTimerRef.current = window.setTimeout(() => {
      setMessages(prev => [
        ...prev,
        {
          id: `b-${stamp + 1}`,
          role: "bot",
          kind: "audience-guide",
          text: choice.previewReply,
          links: choice.links,
          suggestions: starterChoiceSuggestions(choice.id, language),
        },
      ]);
      setIsTyping(false);
      typingTimerRef.current = null;
    }, typingDelay);
  };

  const submitQuestion = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isTyping) return;
    const stamp = Date.now();
    const reply = answerAssistantQuestion(trimmed, {
      language,
      audience,
    });

    if (reply.language !== language) {
      setLanguage(reply.language);
    }
    if (reply.detectedAudience) {
      setAudience(reply.detectedAudience);
    }

    const safeUserText = reply.redactUserMessage
      ? (reply.redactedPlaceholder ?? trimmed)
      : trimmed;

    setActiveTab("chat");
    setMessages(prev => [
      ...prev,
      {
        id: `u-${stamp}`,
        role: "user",
        text: safeUserText,
      },
    ]);
    setDraft("");
    setIsTyping(true);

    // Een korte, begrensde vertraging maakt het antwoord menselijker zonder
    // de chat traag te maken: langere antwoorden krijgen iets meer leestijd.
    const typingDelay = Math.min(1500, Math.max(650, 420 + reply.text.length * 5));
    typingTimerRef.current = window.setTimeout(() => {
      setMessages(prev => [
        ...prev,
        {
          id: `b-${stamp + 1}`,
          role: "bot",
          kind: reply.kind,
          text: reply.text,
          links: reply.links,
          suggestions: reply.suggestions,
        },
      ]);
      setIsTyping(false);
      typingTimerRef.current = null;
    }, typingDelay);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitQuestion(draft);
  };

  return (
    <aside
      className="zk-assistant-root"
      aria-label={copy.headerTitle}
      data-assistant-phase="3"
    >
      {isOpen && (
        <>
          <div
            className="zk-assistant-backdrop"
            aria-hidden="true"
            onClick={handleClose}
          />
          <section
            id={panelId}
            className="zk-assistant-panel"
            role="dialog"
            aria-labelledby={titleId}
            dir={copy.dir}
            lang={copy.code}
          >
            <header className="zk-assistant-header">
              <div className="zk-assistant-header-top">
                <div className="zk-assistant-identity">
                  <span className="zk-assistant-logo-badge" aria-hidden="true">
                    <picture>
                      <source
                        srcSet="/official/zorgkompas-groep-logo-transparent.webp"
                        type="image/webp"
                      />
                      <img
                        src="/official/zorgkompas-groep-logo.jpg"
                        width="40"
                        height="22"
                        alt=""
                      />
                    </picture>
                  </span>
                  <div className="zk-assistant-title-wrap">
                    <h2 id={titleId} className="zk-assistant-title">
                      {copy.headerTitle}
                    </h2>
                    <span className="zk-assistant-badge">
                      <span
                        className="zk-assistant-badge-dot"
                        aria-hidden="true"
                      />
                      {copy.headerBadge}
                    </span>
                  </div>
                </div>
                <div className="zk-assistant-header-actions">
                  <button
                    type="button"
                    className="zk-assistant-icon-btn"
                    onClick={handleReset}
                    aria-label={copy.resetLabel}
                    title={copy.resetLabel}
                  >
                    <RotateCcw size={16} aria-hidden="true" />
                  </button>
                  <button
                    ref={closeBtnRef}
                    type="button"
                    className="zk-assistant-icon-btn"
                    onClick={handleClose}
                    aria-label={copy.closeLabel}
                    title={copy.closeLabel}
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="zk-assistant-toolbar">
                <div className="zk-assistant-tabs" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "chat"}
                    className={`zk-assistant-tab${activeTab === "chat" ? " is-active" : ""}`}
                    onClick={() => setActiveTab("chat")}
                  >
                    <MessageCircle size={13} aria-hidden="true" />
                    <span>{copy.tabChat}</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "guide"}
                    className={`zk-assistant-tab${activeTab === "guide" ? " is-active" : ""}`}
                    onClick={() => setActiveTab("guide")}
                  >
                    <Compass size={13} aria-hidden="true" />
                    <span>{copy.tabGuide}</span>
                  </button>
                </div>

                <div
                  className="zk-assistant-langs"
                  role="group"
                  aria-label={copy.languageLabel}
                >
                  {ASSISTANT_LANGUAGES.map(code => {
                    const langBundle = assistantUiCopy[code];
                    const active = code === language;
                    return (
                      <button
                        key={code}
                        type="button"
                        className={`zk-assistant-lang-btn${active ? " is-active" : ""}`}
                        aria-pressed={active}
                        aria-label={langBundle.nativeLabel}
                        onClick={() => setLanguage(code)}
                      >
                        {langBundle.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            </header>

            <div
              className="zk-assistant-body"
              ref={bodyRef}
              aria-live="polite"
            >
              {activeTab === "chat" ? (
                <>
                  <div className="zk-assistant-msg zk-assistant-msg--bot">
                    <div className="zk-assistant-bubble">
                      {copy.welcomeParagraphs.map((paragraph, idx) => (
                        <p key={paragraph}>
                          {idx === 0 ? <strong>{paragraph}</strong> : paragraph}
                        </p>
                      ))}
                    </div>
                  </div>

                  {messages.length === 0 && (
                    <div className="zk-assistant-choices-wrap">
                      <p className="zk-assistant-choices-label">
                        {copy.choicesHeading}
                      </p>
                      <div className="zk-assistant-choices">
                        {copy.starterChoices.map(choice => (
                          <button
                            key={choice.id}
                            type="button"
                            className="zk-assistant-choice-btn"
                            onClick={() => handleStarterChoice(choice)}
                          >
                            <span>{choice.label}</span>
                            <ChevronRight size={16} aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {messages.map(msg => {
                    return (
                      <div
                        key={msg.id}
                        className={`zk-assistant-msg zk-assistant-msg--${msg.role}`}
                      >
                        <div
                          className={`zk-assistant-bubble${
                            msg.kind === "guardrail"
                              ? " zk-assistant-bubble--guardrail"
                              : ""
                          }`}
                        >
                          <FormattedMessageText text={msg.text} />
                        </div>

                        {msg.links && msg.links.length > 0 && (
                          <div className="zk-assistant-links">
                            {msg.links.map(link => {
                              const openNewTab =
                                link.href.startsWith("http") ||
                                link.href.endsWith(".pdf");
                              return (
                                <a
                                  key={link.href + link.label}
                                  href={link.href}
                                  className="zk-assistant-link-chip"
                                  target={openNewTab ? "_blank" : undefined}
                                  rel={
                                    openNewTab
                                      ? "noopener noreferrer"
                                      : undefined
                                  }
                                  onClick={e =>
                                    handleNavigateLink(e, link.href)
                                  }
                                >
                                  <span>{link.label}</span>
                                  <ArrowUpRight size={14} aria-hidden="true" />
                                </a>
                              );
                            })}
                          </div>
                        )}

                      </div>
                    );
                  })}

                  {isTyping && (
                    <div
                      className="zk-assistant-msg zk-assistant-msg--bot zk-assistant-typing"
                      role="status"
                      aria-live="polite"
                      aria-label={copy.typingLabel}
                    >
                      <div className="zk-assistant-bubble zk-assistant-typing-bubble">
                        <span className="zk-assistant-typing-label">
                          {copy.typingLabel}
                        </span>
                        <span className="zk-assistant-typing-dots" aria-hidden="true">
                          <span />
                          <span />
                          <span />
                        </span>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="zk-assistant-guide">
                  <h3 className="zk-assistant-guide-title">
                    {copy.guideTitle}
                  </h3>
                  <p className="zk-assistant-guide-intro">{copy.guideIntro}</p>
                  <div className="zk-assistant-guide-list">
                    {copy.guideItems.map(item => (
                      <a
                        key={item.id}
                        href={item.href}
                        className="zk-assistant-guide-card"
                        onClick={e => handleNavigateLink(e, item.href)}
                      >
                        <strong>{item.title}</strong>
                        <span>{item.description}</span>
                        <span className="zk-assistant-guide-cta">
                          {item.ctaLabel}
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </span>
                      </a>
                    ))}
                  </div>
                  <p className="zk-assistant-disclaimer">
                    {copy.guideDisclaimer}
                  </p>
                </div>
              )}
            </div>

            <footer className="zk-assistant-footer">
              <form className="zk-assistant-form" onSubmit={handleSubmit}>
                <label
                  className="zk-assistant-sr-only"
                  htmlFor={`${panelId}-input`}
                >
                  {copy.inputLabel}
                </label>
                <input
                  id={`${panelId}-input`}
                  type="text"
                  className="zk-assistant-input"
                  value={draft}
                  onChange={e => setDraft(e.target.value)}
                  placeholder={copy.inputPlaceholder}
                  maxLength={400}
                  autoComplete="off"
                  disabled={isTyping}
                />
                <button
                  type="submit"
                  className="zk-assistant-send"
                  aria-label={copy.sendLabel}
                  disabled={!draft.trim() || isTyping}
                >
                  <Send size={17} aria-hidden="true" />
                </button>
              </form>
              <div className="zk-assistant-footer-meta">
                <p className="zk-assistant-privacy">{copy.privacyHint}</p>
                <a
                  href="/privacy"
                  className="zk-assistant-privacy-link"
                  onClick={e => handleNavigateLink(e, "/privacy")}
                >
                  {copy.privacyLinkLabel}
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
                <a
                  href="/contact"
                  className="zk-assistant-handover"
                  onClick={e => handleNavigateLink(e, "/contact")}
                >
                  {copy.handoverButton}
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
            </footer>
          </section>
        </>
      )}

      <button
        ref={launcherRef}
        type="button"
        className={`zk-assistant-launcher${launcherCollapsed ? " is-collapsed" : ""}`}
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={isOpen ? copy.launcherAriaClose : copy.launcherAriaOpen}
        onPointerDown={handleLauncherPointerDown}
        onPointerUp={handleLauncherPointerUp}
        onPointerCancel={() => {
          launcherPointerStartRef.current = null;
        }}
        onClick={() => {
          if (suppressLauncherClickRef.current) {
            suppressLauncherClickRef.current = false;
            return;
          }
          setIsOpen(prev => !prev);
        }}
      >
        <span className="zk-assistant-launcher-icon" aria-hidden="true">
          {isOpen ? (
            <X size={19} />
          ) : (
            <svg
              className="zk-assistant-compass-icon"
              viewBox="0 0 48 48"
              width="21"
              height="21"
              aria-hidden="true"
            >
              <circle className="zk-assistant-compass-ring" cx="24" cy="24" r="18" />
              <circle className="zk-assistant-compass-ring zk-assistant-compass-ring--inner" cx="24" cy="24" r="12" />
              <path className="zk-assistant-compass-ticks" d="M24 5v5M24 38v5M5 24h5M38 24h5" />
              <path className="zk-assistant-compass-needle-back" d="m29.5 14.5-5.1 9.7-9.7 5.1 5.1-9.7z" />
              <path className="zk-assistant-compass-needle-main" d="m29.5 14.5-5.1 9.7-9.7 5.1 5.1-9.7z" />
              <circle className="zk-assistant-compass-center" cx="24" cy="24" r="2.5" />
            </svg>
          )}
          {!isOpen && <span className="zk-assistant-launcher-dot" />}
        </span>
        <span className="zk-assistant-launcher-label">
          {isOpen ? copy.closeLabel : copy.launcherLabel}
        </span>
      </button>
    </aside>
  );
}

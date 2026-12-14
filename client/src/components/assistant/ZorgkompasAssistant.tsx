import React, { useEffect, useId, useRef, useState } from "react";
import { httpLink, TRPCClientError } from "@trpc/client";
import superjson from "superjson";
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
  canNavigateInPlace,
  navigateWithinSite,
} from "../../lib/site-navigation";
import { trpc } from "../../lib/trpc";
import { publicPaths } from "../../content/site";
import {
  AI_CONSENT_VERSION,
  AI_LIMITS,
  type AiChatInput,
  type AiChatReply,
} from "../../../../shared/assistant-ai";
import {
  ASSISTANT_LANGUAGES,
  assistantUiCopy,
  type AssistantLanguage,
  type AssistantLink,
  type StarterChoice,
} from "./assistantUiCopy";
import {
  answerAssistantQuestion,
  type AssistantReply,
  type AssistantResponseKind,
  type AudienceContext,
} from "./assistantEngine";
import { assistantAiCopy } from "./assistantAiCopy";
import {
  assessClientAssistantInput,
  boundedAiHistory,
  safeAssistantLinks,
  type AiHistoryMessage,
} from "./assistantAiClient";
import "./ZorgkompasAssistant.css";

interface ChatMessage {
  id: string;
  role: "user" | "bot";
  text: string;
  kind?: AssistantResponseKind | AiChatReply["kind"];
  links?: AssistantLink[];
  suggestions?: string[];
  origin: "local" | "ai";
}

type AssistantTab = "chat" | "guide";
type AssistantMode = "local" | "ai";
interface RetryQuestion {
  question: string;
  userId: string;
  language: AssistantLanguage;
}

const STORAGE_KEY = "zorgkompas-assistant-session-v1";
interface PersistedSession {
  version: 2;
  mode: "local";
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
    // Only our explicitly local format is trusted. Legacy/AI history is never rehydrated.
    const messages =
      parsed.version === 2 &&
      parsed.mode === "local" &&
      Array.isArray(parsed.messages)
        ? parsed.messages
            .filter(
              (message): message is ChatMessage =>
                Boolean(message) &&
                message.origin === "local" &&
                typeof message.id === "string" &&
                (message.role === "user" || message.role === "bot") &&
                typeof message.text === "string"
            )
            .map(message => {
              if (message.role !== "user") return message;
              const assessment = assessClientAssistantInput(message.text);
              const localReply = answerAssistantQuestion(message.text, {
                language,
              });
              return assessment.blocked ||
                assessment.redact ||
                localReply.redactUserMessage
                ? { ...message, text: assistantAiCopy[language].hidden }
                : message;
            })
        : [];
    return { version: 2, mode: "local", language, tab, audience, messages };
  } catch {
    return null;
  }
}

function renderInlineBold(text: string): React.ReactNode[] {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .map((segment, index) =>
      segment.startsWith("**") &&
      segment.endsWith("**") &&
      segment.length > 4 ? (
        <strong key={index}>{segment.slice(2, -2)}</strong>
      ) : (
        <React.Fragment key={index}>{segment}</React.Fragment>
      )
    );
}

function FormattedMessageText({ text }: { text: string }) {
  return (
    <>
      {text.split(/\n\n+/).map((block, blockIdx) => {
        const lines = block.split("\n").filter(line => line.trim().length > 0);
        const bullets =
          lines.length > 0 && lines.every(line => /^\s*[•*-]\s+/.test(line));
        const numbered =
          lines.length > 0 && lines.every(line => /^\s*\d+[.)]\s+/.test(line));
        if (bullets || numbered) {
          const List = numbered ? "ol" : "ul";
          return (
            <List key={blockIdx} className="zk-assistant-list">
              {lines.map((line, lineIdx) => (
                <li key={lineIdx}>
                  {renderInlineBold(
                    line.replace(
                      numbered ? /^\s*\d+[.)]\s+/ : /^\s*[•*-]\s+/,
                      ""
                    )
                  )}
                </li>
              ))}
            </List>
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
  const [currentPath, navigate] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState<AssistantLanguage>("nl");
  const [activeTab, setActiveTab] = useState<AssistantTab>("chat");
  const [audience, setAudience] = useState<AudienceContext>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [mode, setMode] = useState<AssistantMode>("local");
  const [showModeChoice, setShowModeChoice] = useState(true);
  const [remaining, setRemaining] = useState<number>(AI_LIMITS.perConversation);
  const [requestError, setRequestError] = useState<
    "unavailable" | "limited" | null
  >(null);
  const [retryQuestion, setRetryQuestion] = useState<RetryQuestion | null>(
    null
  );
  const [launcherCollapsed, setLauncherCollapsed] = useState(false);
  const [launcherSwipeX, setLauncherSwipeX] = useState(0);

  const panelId = useId();
  const titleId = useId();
  const choiceTitleId = useId();
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const choiceRef = useRef<HTMLDivElement | null>(null);
  const launcherPointerStartRef = useRef<number | null>(null);
  const suppressLauncherClickRef = useRef(false);
  const modeRef = useRef<AssistantMode>("local");
  const consentRef = useRef(false);
  const rpcRef = useRef<ReturnType<typeof trpc.createClient> | null>(null);
  const sessionTokenRef = useRef<string | null>(null);
  const aiHistoryRef = useRef<AiHistoryMessage[]>([]);
  const generationRef = useRef(0);
  const sequenceRef = useRef(0);
  const pendingRef = useRef<AbortController | null>(null);
  const requestLockedRef = useRef(false);
  const copy = assistantUiCopy[language];
  const aiCopy = assistantAiCopy[language];
  const rpc = () => {
    // Lazy, typed and SSR-safe: no provider or mutation cache holds AI content.
    // A dedicated non-batched link lets abort cancel this request independently.
    if (!rpcRef.current) {
      rpcRef.current = trpc.createClient({
        links: [httpLink({ url: "/api/trpc", transformer: superjson })],
      });
    }
    return rpcRef.current;
  };

  useEffect(
    () => () => {
      generationRef.current += 1;
      pendingRef.current?.abort();
      pendingRef.current = null;
      consentRef.current = false;
      aiHistoryRef.current = [];
      sessionTokenRef.current = null;
    },
    []
  );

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

  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    try {
      // Both the synchronous ref and render state must say local before writing.
      if (mode !== "local" || modeRef.current !== "local") {
        window.sessionStorage.removeItem(STORAGE_KEY);
        return;
      }
      const payload: PersistedSession = {
        version: 2,
        mode: "local",
        language,
        tab: activeTab,
        audience,
        messages: messages.filter(message => message.origin === "local"),
      };
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota or private-mode restrictions.
    }
  }, [hydrated, mode, language, activeTab, audience, messages]);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        launcherRef.current?.focus();
      }
      if (
        event.key !== "Tab" ||
        !window.matchMedia("(max-width: 640px)").matches
      )
        return;
      const panel = panelRef.current;
      if (!panel) return;
      const controls = [
        ...panel.querySelectorAll<HTMLElement>(
          'button:not(:disabled), a[href], input:not(:disabled), [tabindex="0"]'
        ),
      ].filter(element => element.getClientRects().length > 0);
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (!first || !last) return;
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          !panel.contains(document.activeElement))
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last ||
          !panel.contains(document.activeElement))
      ) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const container = bodyRef.current;
    if (!container) return;
    if (showModeChoice) {
      container.scrollTop = 0;
      return;
    }
    if (activeTab === "chat" && messages.length > 0) {
      const userMessages = container.querySelectorAll<HTMLElement>(
        ".zk-assistant-msg--user"
      );
      const latestQuestion = userMessages[userMessages.length - 1];
      if (latestQuestion) {
        const frame = requestAnimationFrame(() =>
          latestQuestion.scrollIntoView({ block: "start", behavior: "auto" })
        );
        return () => cancelAnimationFrame(frame);
      }
    } else {
      container.scrollTop = 0;
    }
  }, [isOpen, activeTab, messages, showModeChoice]);

  const nextId = (prefix: string) =>
    `${prefix}-${++sequenceRef.current}-${Date.now()}`;
  const handleClose = () => {
    setIsOpen(false);
    launcherRef.current?.focus();
  };

  const clearConversation = () => {
    // Invalidate first; even a transport that finishes after abort cannot display a reply.
    generationRef.current += 1;
    pendingRef.current?.abort();
    pendingRef.current = null;
    requestLockedRef.current = false;
    aiHistoryRef.current = [];
    setIsPending(false);
    setRequestError(null);
    setRetryQuestion(null);
    setMessages([]);
    setAudience(null);
    setDraft("");
    setActiveTab("chat");
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* No storage needed. */
    }
  };

  const focusInput = () =>
    requestAnimationFrame(() => inputRef.current?.focus());
  const chooseLocal = () => {
    // Consent is memory-only, and withdrawal is synchronous before clearing React state.
    consentRef.current = false;
    modeRef.current = "local";
    clearConversation();
    sessionTokenRef.current = null;
    setMode("local");
    setRemaining(AI_LIMITS.perConversation);
    setShowModeChoice(false);
    focusInput();
  };
  const chooseAi = () => {
    clearConversation();
    sessionTokenRef.current = null;
    consentRef.current = true;
    modeRef.current = "ai";
    setMode("ai");
    setRemaining(AI_LIMITS.perConversation);
    setShowModeChoice(false);
    focusInput();
    // No request on this click. The first screened question creates the session.
  };
  const handleReset = () => {
    clearConversation();
    // Keep an issued token and its quota: clearing context does not refill the budget.
    focusInput();
  };
  const openModeChoice = () => {
    setShowModeChoice(true);
    setActiveTab("chat");
    requestAnimationFrame(() => {
      choiceRef.current?.scrollIntoView({ block: "start" });
      choiceRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    });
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
  const handleLauncherPointerMove = (
    event: React.PointerEvent<HTMLButtonElement>
  ) => {
    const start = launcherPointerStartRef.current;
    if (start === null) return;
    setLauncherSwipeX(Math.max(-40, Math.min(72, event.clientX - start)));
  };
  const handleLauncherPointerUp = (
    event: React.PointerEvent<HTMLButtonElement>
  ) => {
    const startX = launcherPointerStartRef.current;
    launcherPointerStartRef.current = null;
    const distance = startX === null ? 0 : event.clientX - startX;
    setLauncherSwipeX(0);
    if (Math.abs(distance) < 48) return;
    suppressLauncherClickRef.current = true;
    setLauncherCollapsed(distance > 0);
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
    if (isExternalOrFileLink(href) || !canNavigateInPlace(event)) return;
    event.preventDefault();
    navigateWithinSite(href, navigate);
    if (window.matchMedia("(max-width: 640px)").matches) handleClose();
  };

  const appendLocalReply = (
    reply: AssistantReply,
    userText: string,
    userId?: string
  ) => {
    const user: ChatMessage = {
      id: userId ?? nextId("u"),
      role: "user",
      text: userText,
      origin: "local",
    };
    const bot: ChatMessage = {
      id: nextId("b"),
      role: "bot",
      text: reply.text,
      kind: reply.kind,
      links: safeAssistantLinks(reply.links),
      suggestions: reply.suggestions,
      origin: "local",
    };
    setMessages(previous => [...previous, ...(!userId ? [user] : []), bot]);
    setDraft("");
    setActiveTab("chat");
    setShowModeChoice(false);
    setRequestError(null);
    setRetryQuestion(null);
    if (reply.language !== language) setLanguage(reply.language);
    if (reply.detectedAudience) setAudience(reply.detectedAudience);
  };

  const requestAiAnswer = async (
    question: string,
    questionLanguage: AssistantLanguage,
    userId?: string
  ) => {
    if (
      requestLockedRef.current ||
      modeRef.current !== "ai" ||
      !consentRef.current
    )
      return;
    if (remaining <= 0) {
      setRequestError("limited");
      return;
    }
    requestLockedRef.current = true;
    const generation = ++generationRef.current;
    const controller = new AbortController();
    pendingRef.current = controller;
    const existingUserId = userId ?? nextId("u");
    const active = () =>
      generationRef.current === generation &&
      modeRef.current === "ai" &&
      consentRef.current &&
      !controller.signal.aborted;
    const requestCopy = assistantAiCopy[questionLanguage];
    if (!userId) {
      setMessages(previous => [
        ...previous,
        {
          id: existingUserId,
          role: "user",
          text: question,
          origin: "ai",
        },
      ]);
    }
    setDraft("");
    setActiveTab("chat");
    setRequestError(null);
    setRetryQuestion(null);
    setIsPending(true);
    // A transport timeout is explicit, not a hidden retry.
    const timeout = window.setTimeout(
      () => controller.abort(),
      AI_LIMITS.timeoutMs + 5000
    );
    let attemptedChat = false;
    const showUnavailable = (kind: "unavailable" | "limited") => {
      if (
        generationRef.current !== generation ||
        modeRef.current !== "ai" ||
        !consentRef.current
      )
        return;
      const local = answerAssistantQuestion(question, {
        language: questionLanguage,
        audience,
      });
      setMessages(previous => [
        ...previous,
        {
          id: nextId("b"),
          role: "bot",
          text: local.text,
          kind: local.kind,
          links: safeAssistantLinks(local.links),
          suggestions: local.suggestions,
          origin: "local",
        },
      ]);
      setRequestError(kind);
      setRetryQuestion({
        question,
        userId: existingUserId,
        language: questionLanguage,
      });
      setDraft(question);
    };
    try {
      // This path is unreachable before an explicit choice, and input has been screened.
      if (!sessionTokenRef.current) {
        const session = await rpc().system.assistant.createSession.mutate(
          undefined,
          { signal: controller.signal }
        );
        if (!active()) return;
        sessionTokenRef.current = session.sessionToken;
      }
      if (!active()) return;
      const history = boundedAiHistory(
        aiHistoryRef.current,
        question,
        questionLanguage
      );
      // Defense in depth immediately before either question or history reaches the server.
      if (
        history.some(message => {
          const assessment = assessClientAssistantInput(message.content);
          return assessment.blocked || assessment.crisis || assessment.redact;
        })
      ) {
        const assessment = assessClientAssistantInput(question);
        appendLocalReply(
          {
            kind: "guardrail",
            language: questionLanguage,
            text: assessment.crisis
              ? requestCopy.crisis
              : requestCopy.privacyBlocked,
            links: [],
          },
          requestCopy.hidden,
          existingUserId
        );
        setMessages(previous =>
          previous.map(message =>
            message.id === existingUserId
              ? { ...message, text: requestCopy.hidden }
              : message
          )
        );
        return;
      }
      const input: AiChatInput = {
        consent: true,
        consentVersion: AI_CONSENT_VERSION,
        sessionToken: sessionTokenRef.current!,
        language: questionLanguage,
        messages: history,
        // Only a public pathname; no search params, fragments or browser URL are sent.
        currentPath:
          publicPaths.find(path => path === currentPath.split(/[?#]/)[0]) ??
          "/",
      };
      attemptedChat = true;
      setRemaining(count => Math.max(0, count - 1));
      const reply: AiChatReply = await rpc().system.assistant.chat.mutate(
        input,
        { signal: controller.signal }
      );
      if (!active()) return;
      if (
        typeof reply.remaining === "number" &&
        Number.isFinite(reply.remaining)
      ) {
        setRemaining(
          Math.min(
            AI_LIMITS.perConversation,
            Math.max(0, Math.floor(reply.remaining))
          )
        );
      }
      const redacted = reply.redactUserMessage === true;
      if (redacted) {
        // The server may have flagged an OLDER untrusted turn, not this latest question.
        // Remove the complete transcript without refilling the issued token's quota.
        aiHistoryRef.current = [];
        setMessages([
          {
            id: existingUserId,
            role: "user",
            text: requestCopy.hidden,
            origin: "local",
          },
        ]);
      }
      const replyLanguage = ASSISTANT_LANGUAGES.includes(reply.language)
        ? reply.language
        : questionLanguage;
      setLanguage(replyLanguage);
      setMessages(previous => [
        ...previous,
        {
          id: nextId("b"),
          role: "bot",
          text: reply.text,
          kind: reply.kind,
          links: safeAssistantLinks(reply.links),
          suggestions: reply.suggestions,
          origin: reply.kind === "ai" ? "ai" : "local",
        },
      ]);
      if (reply.kind === "ai" && !redacted) {
        // Only successful AI turns enter context. Local/guarded/error responses never do.
        aiHistoryRef.current = [
          ...history,
          { role: "assistant" as const, content: reply.text.slice(0, 1800) },
        ].slice(-AI_LIMITS.maxMessages);
      }
      if (reply.kind === "unavailable" || reply.kind === "limited") {
        setRequestError(reply.kind);
        if (!redacted) {
          setRetryQuestion({
            question,
            userId: existingUserId,
            language: questionLanguage,
          });
          setDraft(question);
        }
      }
    } catch (error) {
      // Never expose raw server errors (which could contain submitted data), and never retry automatically.
      showUnavailable(
        error instanceof TRPCClientError &&
          error.data?.code === "TOO_MANY_REQUESTS"
          ? "limited"
          : "unavailable"
      );
    } finally {
      window.clearTimeout(timeout);
      if (generationRef.current === generation) {
        pendingRef.current = null;
        requestLockedRef.current = false;
        setIsPending(false);
        // Session failures do not consume a completion; attempted completions already counted above.
        if (!attemptedChat && !sessionTokenRef.current)
          aiHistoryRef.current = [];
      }
    }
  };

  const submitQuestion = (rawText: string, retry?: RetryQuestion) => {
    const question = rawText.trim();
    if (!question || requestLockedRef.current) return;
    const questionLanguage = retry?.language ?? language;
    const safety = assessClientAssistantInput(question);
    const local = answerAssistantQuestion(question, {
      language: questionLanguage,
      audience,
    });
    const localCopy = assistantAiCopy[local.language];
    // Crisis first, including when BSN or medical data occurs in the same message.
    if (safety.crisis || local.guardrailId === "crisis-safety") {
      appendLocalReply(
        {
          kind: "guardrail",
          language: local.language,
          text: localCopy.crisis,
          links: [
            { href: "tel:112", label: "112" },
            { href: "https://www.113.nl", label: "113.nl" },
          ],
        },
        localCopy.hidden,
        retry?.userId
      );
      return;
    }
    if (safety.blocked || safety.redact || local.redactUserMessage) {
      appendLocalReply(
        {
          kind: "guardrail",
          language: local.language,
          text: local.redactUserMessage ? local.text : localCopy.privacyBlocked,
          links: local.redactUserMessage
            ? local.links
            : [
                {
                  href: "/contact",
                  label: assistantUiCopy[local.language].handoverButton,
                },
              ],
        },
        localCopy.hidden,
        retry?.userId
      );
      return;
    }
    if (question.length > AI_LIMITS.maxQuestionChars) {
      appendLocalReply(
        {
          kind: "guardrail",
          language: questionLanguage,
          text: aiCopy.questionTooLong,
          links: [],
        },
        aiCopy.hidden,
        retry?.userId
      );
      return;
    }
    if (modeRef.current === "local" || local.kind === "guardrail") {
      appendLocalReply(
        local,
        local.redactUserMessage ? localCopy.hidden : question,
        retry?.userId
      );
      return;
    }
    if (local.language !== language) setLanguage(local.language);
    void requestAiAnswer(
      question,
      retry?.language ?? local.language,
      retry?.userId
    );
  };

  const handleStarterChoice = (choice: StarterChoice) => {
    if (requestLockedRef.current) return;
    if (modeRef.current === "ai") {
      submitQuestion(choice.label);
      return;
    }
    const nextAudience = starterChoiceToAudience(choice.id);
    if (nextAudience) setAudience(nextAudience);
    appendLocalReply(
      {
        kind: "audience-guide",
        language,
        text: choice.previewReply,
        links: choice.links,
        suggestions: starterChoiceSuggestions(choice.id, language),
      },
      choice.label
    );
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const retry =
      retryQuestion && draft.trim() === retryQuestion.question
        ? retryQuestion
        : undefined;
    submitQuestion(draft, retry);
  };

  return (
    <aside
      className="zk-assistant-root"
      aria-label={copy.headerTitle}
      data-assistant-phase="ai-choice"
      data-assistant-mode={mode}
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
            ref={panelRef}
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
                        srcSet="/assistant/ai-assistant-logo.webp"
                        type="image/webp"
                      />
                      <img
                        src="/assistant/ai-assistant-logo.png"
                        width="48"
                        height="48"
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
                      {mode === "ai" ? aiCopy.aiBadge : aiCopy.localBadge}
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
                  {ASSISTANT_LANGUAGES.map(code => (
                    <button
                      key={code}
                      type="button"
                      className={`zk-assistant-lang-btn${code === language ? " is-active" : ""}`}
                      aria-pressed={code === language}
                      aria-label={assistantUiCopy[code].nativeLabel}
                      disabled={isPending}
                      onClick={() => setLanguage(code)}
                    >
                      {assistantUiCopy[code].shortLabel}
                    </button>
                  ))}
                </div>
              </div>
              <div className="zk-assistant-mode-bar">
                {mode === "ai" && (
                  <span className="zk-assistant-quota" role="status">
                    {aiCopy.remaining(remaining)}
                  </span>
                )}
                <button
                  type="button"
                  className="zk-assistant-mode-btn"
                  onClick={mode === "ai" ? chooseLocal : openModeChoice}
                  aria-expanded={mode === "local" ? showModeChoice : undefined}
                  aria-controls={
                    mode === "local" ? `${panelId}-choice` : undefined
                  }
                >
                  {mode === "ai" ? aiCopy.withdraw : aiCopy.viewChoice}
                </button>
              </div>
            </header>

            <div className="zk-assistant-body" ref={bodyRef}>
              {showModeChoice && (
                <div
                  id={`${panelId}-choice`}
                  ref={choiceRef}
                  className="zk-assistant-mode-choice"
                  role="region"
                  aria-labelledby={choiceTitleId}
                >
                  <h3 id={choiceTitleId}>{aiCopy.choiceTitle}</h3>
                  <p>{aiCopy.choiceIntro}</p>
                  <p>{aiCopy.processing}</p>
                  <p>
                    <strong>{aiCopy.sensitive}</strong>
                  </p>
                  <p>{aiCopy.storage}</p>
                  <p>{aiCopy.provider}</p>
                  <p>{aiCopy.limits}</p>
                  <p>{aiCopy.switching}</p>
                  <a
                    href="/privacy"
                    className="zk-assistant-privacy-link"
                    onClick={event => handleNavigateLink(event, "/privacy")}
                  >
                    {copy.privacyLinkLabel}
                    <ArrowUpRight size={12} aria-hidden="true" />
                  </a>
                  <div className="zk-assistant-mode-choice-actions">
                    <button
                      type="button"
                      className="zk-assistant-mode-choice-btn"
                      onClick={chooseLocal}
                    >
                      {aiCopy.stayLocal}
                    </button>
                    <button
                      type="button"
                      className="zk-assistant-mode-choice-btn"
                      onClick={chooseAi}
                    >
                      {aiCopy.useAi}
                    </button>
                  </div>
                </div>
              )}
              {activeTab === "chat" ? (
                <>
                  <div className="zk-assistant-msg zk-assistant-msg--bot">
                    <div className="zk-assistant-bubble">
                      {copy.welcomeParagraphs.map((paragraph, index) => (
                        <p key={paragraph}>
                          {index === 0 ? (
                            <strong>{paragraph}</strong>
                          ) : (
                            paragraph
                          )}
                        </p>
                      ))}
                      {mode === "ai" && <p>{aiCopy.aiIntro}</p>}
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
                            disabled={
                              isPending || (mode === "ai" && remaining <= 0)
                            }
                            onClick={() => handleStarterChoice(choice)}
                          >
                            <span>{choice.label}</span>
                            <ChevronRight size={16} aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div
                    className="zk-assistant-conversation"
                    role="log"
                    aria-live="polite"
                    aria-relevant="additions text"
                    aria-label={copy.tabChat}
                  >
                    {messages.map(message => (
                      <div
                        key={message.id}
                        className={`zk-assistant-msg zk-assistant-msg--${message.role}`}
                      >
                        {message.role === "bot" && mode === "ai" && (
                          <span className="zk-assistant-answer-origin">
                            {message.origin === "ai"
                              ? aiCopy.aiAnswer
                              : aiCopy.localAnswer}
                          </span>
                        )}
                        <div
                          className={`zk-assistant-bubble${message.kind === "guardrail" ? " zk-assistant-bubble--guardrail" : ""}`}
                        >
                          <FormattedMessageText text={message.text} />
                        </div>
                        {message.links && message.links.length > 0 && (
                          <div className="zk-assistant-links">
                            {safeAssistantLinks(message.links).map(link => {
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
                                  onClick={event =>
                                    handleNavigateLink(event, link.href)
                                  }
                                >
                                  <span>{link.label}</span>
                                  <ArrowUpRight size={14} aria-hidden="true" />
                                </a>
                              );
                            })}
                          </div>
                        )}
                        {message.suggestions &&
                          message.suggestions.length > 0 && (
                            <div
                              className="zk-assistant-suggestions"
                              role="group"
                              aria-label={aiCopy.suggestions}
                            >
                              {message.suggestions
                                .slice(0, 3)
                                .map((suggestion, index) => (
                                  <button
                                    key={`${index}-${suggestion}`}
                                    type="button"
                                    className="zk-assistant-suggestion-btn"
                                    disabled={
                                      isPending ||
                                      (mode === "ai" && remaining <= 0)
                                    }
                                    onClick={() => submitQuestion(suggestion)}
                                  >
                                    {suggestion}
                                  </button>
                                ))}
                            </div>
                          )}
                      </div>
                    ))}
                  </div>
                  {isPending && (
                    <div
                      className="zk-assistant-msg zk-assistant-msg--bot zk-assistant-typing"
                      role="status"
                      aria-live="polite"
                    >
                      <div className="zk-assistant-bubble zk-assistant-typing-bubble">
                        <span className="zk-assistant-typing-label">
                          {aiCopy.loading}
                        </span>
                        <span
                          className="zk-assistant-typing-dots"
                          aria-hidden="true"
                        >
                          <span />
                          <span />
                          <span />
                        </span>
                      </div>
                    </div>
                  )}
                  {requestError && !isPending && (
                    <div
                      className="zk-assistant-request-error"
                      role="status"
                      aria-live="polite"
                    >
                      <p>
                        {requestError === "limited"
                          ? aiCopy.limited
                          : aiCopy.error}
                      </p>
                      <div className="zk-assistant-mode-choice-actions">
                        {retryQuestion && remaining > 0 && (
                          <button
                            type="button"
                            className="zk-assistant-mode-choice-btn"
                            onClick={() =>
                              submitQuestion(
                                retryQuestion.question,
                                retryQuestion
                              )
                            }
                          >
                            {aiCopy.retry}
                          </button>
                        )}
                        <button
                          type="button"
                          className="zk-assistant-mode-choice-btn"
                          onClick={chooseLocal}
                        >
                          {aiCopy.continueLocal}
                        </button>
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
                        onClick={event => handleNavigateLink(event, item.href)}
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
                  ref={inputRef}
                  id={`${panelId}-input`}
                  type="text"
                  className="zk-assistant-input"
                  value={draft}
                  onChange={event => setDraft(event.target.value)}
                  placeholder={copy.inputPlaceholder}
                  maxLength={AI_LIMITS.maxQuestionChars}
                  autoComplete="off"
                  disabled={isPending}
                />
                <button
                  type="submit"
                  className="zk-assistant-send"
                  aria-label={copy.sendLabel}
                  disabled={
                    !draft.trim() ||
                    isPending ||
                    (mode === "ai" && remaining <= 0)
                  }
                >
                  <Send size={17} aria-hidden="true" />
                </button>
              </form>
              <div className="zk-assistant-footer-meta">
                <p className="zk-assistant-privacy">{copy.privacyHint}</p>
                <a
                  href="/privacy"
                  className="zk-assistant-privacy-link"
                  onClick={event => handleNavigateLink(event, "/privacy")}
                >
                  {copy.privacyLinkLabel}
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
                <a
                  href="/contact"
                  className="zk-assistant-handover"
                  onClick={event => handleNavigateLink(event, "/contact")}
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
        className={`zk-assistant-launcher${launcherCollapsed ? " is-collapsed" : ""}${launcherSwipeX > 0 ? " is-swiping" : ""}`}
        style={{ "--launcher-swipe-x": `${launcherSwipeX}px` } as React.CSSProperties}
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={isOpen ? copy.launcherAriaClose : copy.launcherAriaOpen}
        onPointerDown={handleLauncherPointerDown}
        onPointerMove={handleLauncherPointerMove}
        onPointerUp={handleLauncherPointerUp}
        onPointerCancel={() => {
          launcherPointerStartRef.current = null;
          setLauncherSwipeX(0);
        }}
        onClick={() => {
          if (suppressLauncherClickRef.current) {
            suppressLauncherClickRef.current = false;
            return;
          }
          if (isOpen) handleClose();
          else setIsOpen(true);
        }}
      >
        <span className="zk-assistant-launcher-icon" aria-hidden="true">
          <picture>
            <source
              srcSet="/assistant/ai-assistant-logo.webp"
              type="image/webp"
            />
            <img
              src="/assistant/ai-assistant-logo.png"
              width="48"
              height="48"
              alt=""
            />
          </picture>
          {!isOpen && <span className="zk-assistant-launcher-dot" />}
        </span>
        <span className="zk-assistant-launcher-label">
          {isOpen ? copy.closeLabel : aiCopy.launcher}
        </span>
      </button>
    </aside>
  );
}

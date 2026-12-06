export type SpeechState = "idle" | "speaking" | "paused" | "error";

// Based on the isolated step-3 Reader; no browser globals or external service.
export function splitText(text: string, max = 200): string[] {
  if (!Number.isInteger(max) || max < 1) {
    throw new RangeError("De tekstgrens moet een positief geheel getal zijn.");
  }
  const words = text.trim().split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  let chunk = "";
  for (const word of words) {
    if (chunk && chunk.length + word.length + 1 > max) {
      chunks.push(chunk);
      chunk = "";
    }
    if (word.length > max) {
      if (chunk) {
        chunks.push(chunk);
        chunk = "";
      }
      for (let i = 0; i < word.length; i += max) {
        chunks.push(word.slice(i, i + max));
      }
    } else {
      chunk += `${chunk ? " " : ""}${word}`;
    }
  }
  if (chunk) chunks.push(chunk);
  return chunks;
}

export function localDutchVoices(voices: SpeechSynthesisVoice[]) {
  return voices.filter(
    voice => /^nl(?:-|$)/i.test(voice.lang) && voice.localService === true
  );
}

export const editorialSelector = "h1, h2, h3, p, li";
export const excludedEditorialSelector = [
  "form",
  "input",
  "textarea",
  "select",
  "option",
  "button",
  "nav",
  "footer",
  "script",
  "style",
  "template",
  "noscript",
  "svg",
  "canvas",
  "audio",
  "video",
  "[hidden]",
  '[aria-hidden="true"]',
  "[inert]",
  '[contenteditable]:not([contenteditable="false"])',
  '[role="button"]',
  '[role="navigation"]',
  ".site-tools",
  ".partners-section",
  ".quality-section",
  ".brand",
  ".logo",
  ".partner-logo",
].join(", ");

/** Only editorial text nodes: never form values, navigation, controls or alt text.
 * A single ordered traversal prevents nested li/p content being read twice.
 */
export function mainEditorialText(main: Element | null): string {
  if (
    !main ||
    main.tagName.toLowerCase() !== "main" ||
    main.closest(excludedEditorialSelector)
  )
    return "";
  const parts: string[] = [];
  function visit(node: Node, editorial: boolean) {
    if (node.nodeType === 3) {
      if (editorial) parts.push(node.textContent ?? "");
      return;
    }
    if (node.nodeType !== 1) return;
    const element = node as Element;
    if (element.matches(excludedEditorialSelector)) return;
    if (element.matches("details:not([open])")) return;
    const block = element.matches(editorialSelector);
    if (block) parts.push("\n\n");
    if (element.tagName.toLowerCase() === "br") parts.push(" ");
    for (const child of Array.from(element.childNodes))
      visit(child, editorial || block);
    if (block) parts.push("\n\n");
  }
  visit(main, false);
  return parts
    .join("")
    .split(/\n+/)
    .map(line => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n\n");
}

export class Reader {
  state: SpeechState = "idle";
  private generation = 0;
  // Retain the current utterance while the native engine is using it.
  private current?: SpeechSynthesisUtterance;
  private pendingNext?: () => void;

  constructor(
    private engine: SpeechSynthesis,
    private makeUtterance: (text: string) => SpeechSynthesisUtterance,
    private update: (state: SpeechState, message: string) => void
  ) {}

  private set(state: SpeechState, message: string) {
    this.state = state;
    this.update(state, message);
  }

  private fail() {
    this.generation++;
    this.current = undefined;
    this.pendingNext = undefined;
    try {
      this.engine.cancel();
    } catch {
      /* Unavailable native engine. */
    }
    this.set(
      "error",
      "Voorlezen is onderbroken. Probeer opnieuw of lees de tekst op het scherm."
    );
  }

  start(text: string, voice: SpeechSynthesisVoice | undefined, rate: number) {
    this.stop();
    if (!voice || !localDutchVoices([voice]).length) {
      this.set(
        "error",
        "Geen lokale Nederlandse stem beschikbaar. De tekst blijft leesbaar."
      );
      return;
    }
    const chunks = splitText(text);
    if (!chunks.length) {
      this.set("idle", "Geen openbare hoofdtekst om voor te lezen.");
      return;
    }
    const generation = this.generation;
    let i = 0;
    const next = () => {
      if (generation !== this.generation) return;
      if (i >= chunks.length) {
        this.current = undefined;
        this.set("idle", "Voorlezen afgerond.");
        return;
      }
      try {
        const utterance = this.makeUtterance(chunks[i++]);
        this.current = utterance;
        utterance.voice = voice;
        utterance.lang = voice.lang;
        utterance.rate = Number.isFinite(rate)
          ? Math.max(0.8, Math.min(1.2, rate))
          : 1;
        utterance.onend = () => {
          if (generation !== this.generation) return;
          if (this.state === "paused") this.pendingNext = next;
          else next();
        };
        utterance.onerror = () => {
          if (generation === this.generation) this.fail();
        };
        this.set(
          "speaking",
          "De lokale toestelstem leest de openbare hoofdtekst voor."
        );
        // cancel() does not necessarily reset the native engine's paused flag.
        if (this.engine.paused) this.engine.resume();
        this.engine.speak(utterance);
      } catch {
        if (generation === this.generation) this.fail();
      }
    };
    next();
  }

  pause() {
    if (this.state !== "speaking") return;
    try {
      this.engine.pause();
      this.set(
        "paused",
        "Voorlezen gepauzeerd; kies Hervatten om verder te gaan."
      );
    } catch {
      this.fail();
    }
  }

  resume() {
    if (this.state !== "paused") return;
    try {
      this.engine.resume();
      this.set("speaking", "Voorlezen hervat.");
      const next = this.pendingNext;
      this.pendingNext = undefined;
      next?.();
    } catch {
      this.fail();
    }
  }

  stop() {
    this.generation++;
    this.current = undefined;
    this.pendingNext = undefined;
    try {
      this.engine.cancel();
    } catch {
      /* Keep stop safe during teardown. */
    }
    this.set("idle", "Voorlezen gestopt.");
  }
}

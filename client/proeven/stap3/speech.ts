export type SpeechState = "idle" | "speaking" | "paused" | "error";
export function splitText(text: string, max = 200): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  let chunk = "";
  for (const word of words) {
    if (chunk && chunk.length + word.length + 1 > max) { chunks.push(chunk); chunk = ""; }
    if (word.length > max) {
      if (chunk) { chunks.push(chunk); chunk = ""; }
      for (let i = 0; i < word.length; i += max) chunks.push(word.slice(i, i + max));
    } else chunk += `${chunk ? " " : ""}${word}`;
  }
  if (chunk) chunks.push(chunk);
  return chunks;
}
export function localDutchVoices(voices: SpeechSynthesisVoice[]) {
  return voices.filter(v => /^nl(?:-|$)/i.test(v.lang) && v.localService);
}
export class Reader {
  state: SpeechState = "idle";
  private generation = 0;
  private current?: SpeechSynthesisUtterance;
  constructor(private engine: SpeechSynthesis, private makeUtterance: (s: string) => SpeechSynthesisUtterance, private update: (state: SpeechState, message: string) => void) {}
  private set(state: SpeechState, message: string) { this.state = state; this.update(state, message); }
  start(text: string, voice: SpeechSynthesisVoice | undefined, rate: number) {
    this.stop();
    if (!voice || !localDutchVoices([voice]).length) { this.set("error", "Geen lokale Nederlandse stem beschikbaar. De tekst blijft leesbaar."); return; }
    const chunks = splitText(text);
    if (!chunks.length) { this.set("idle", "Geen tekst om voor te lezen."); return; }
    const generation = this.generation;
    let i = 0;
    const next = () => {
      if (generation !== this.generation) return;
      if (i >= chunks.length) { this.current = undefined; this.set("idle", "Voorlezen afgerond."); return; }
      const u = this.makeUtterance(chunks[i++]);
      this.current = u;
      u.voice = voice; u.lang = voice.lang; u.rate = Math.max(.7, Math.min(1.3, rate));
      u.onend = () => { if (generation === this.generation) next(); };
      u.onerror = () => { if (generation === this.generation) { this.generation++; this.engine.cancel(); this.current = undefined; this.set("error", "Voorlezen is onderbroken. Probeer opnieuw of lees de tekst op het scherm."); } };
      this.set("speaking", "De lokale toestelstem leest de openbare tekst voor.");
      this.engine.speak(u);
    };
    next();
  }
  pause() { if (this.state === "speaking") { this.engine.pause(); this.set("paused", "Voorlezen gepauzeerd; gebruik Hervatten om verder te gaan."); } }
  resume() { if (this.state === "paused") { this.engine.resume(); this.set("speaking", "Voorlezen hervat."); } }
  stop() { this.generation++; this.engine.cancel(); this.current = undefined; this.set("idle", "Voorlezen gestopt."); }
}

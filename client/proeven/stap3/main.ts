import { pages } from "../../src/content/site";
import { index, search, type Audience } from "./search";
import { localDutchVoices, Reader, type SpeechState } from "./speech";
const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const reading = el("reading");
const source = pages["/voor-jongeren"];
const original = { title: source.heading, text: [source.intro, ...(source.paragraphs ?? [])].join("\n\n") };
function renderArticle(target: HTMLElement, title: string, body: string) {
  const h = document.createElement("h3"); h.textContent = title;
  target.replaceChildren(h);
  for (const text of body.split(/\n\s*\n/)) { const p = document.createElement("p"); p.textContent = text; target.append(p); }
}
renderArticle(reading, original.title, original.text);
const textSize = el<HTMLSelectElement>("text-size"), lineHeight = el<HTMLSelectElement>("line-height"), contrast = el<HTMLInputElement>("contrast");
function applyReading() { reading.style.fontSize = `${textSize.value}em`; reading.style.lineHeight = lineHeight.value; reading.classList.toggle("high-contrast", contrast.checked); }
[textSize, lineHeight, contrast].forEach(x => x.addEventListener("change", applyReading));
el("reset-reading").addEventListener("click", () => { textSize.value = "1"; lineHeight.value = "1.65"; contrast.checked = false; applyReading(); });
const voiceSelect = el<HTMLSelectElement>("voice");
const status = el("speech-status");
let voices: SpeechSynthesisVoice[] = [];
function speechState(state: SpeechState, message: string) {
  status.textContent = message;
  el<HTMLButtonElement>("speak").disabled = !voices.length;
  el<HTMLButtonElement>("pause").disabled = state !== "speaking";
  el<HTMLButtonElement>("resume").disabled = state !== "paused";
  el<HTMLButtonElement>("stop").disabled = state !== "speaking" && state !== "paused";
}
let reader: Reader | undefined;
if ("speechSynthesis" in window && "SpeechSynthesisUtterance" in window) {
  reader = new Reader(speechSynthesis, s => new SpeechSynthesisUtterance(s), speechState);
  const loadVoices = () => {
    voices = localDutchVoices(speechSynthesis.getVoices());
    voiceSelect.replaceChildren();
    if (!voices.length) { const option = new Option("Geen geschikte lokale stem", ""); voiceSelect.add(option); }
    for (const [i, v] of voices.entries()) voiceSelect.add(new Option(`${v.name} · ${v.lang}`, String(i)));
    speechState(reader!.state, voices.length ? `${voices.length} lokale Nederlandse stem(men) beschikbaar. Start zelf met Lees voor.` : "Geen lokale Nederlandse stem gevonden. Voorlezen blijft uit; de tekst blijft volledig leesbaar.");
  };
  speechSynthesis.addEventListener("voiceschanged", loadVoices); loadVoices();
  el("speak").addEventListener("click", () => reader!.start(reading.textContent ?? "", voices[Number(voiceSelect.value)], Number(el<HTMLSelectElement>("rate").value)));
  el("pause").addEventListener("click", () => reader!.pause());
  el("resume").addEventListener("click", () => reader!.resume());
  el("stop").addEventListener("click", () => reader!.stop());
  window.addEventListener("pagehide", () => reader!.stop());
  window.addEventListener("hashchange", () => reader!.stop());
} else speechState("idle", "Deze browser biedt geen geschikte voorleesfunctie. De tekst blijft leesbaar.");
const query = el<HTMLInputElement>("query"), audience = el<HTMLSelectElement>("audience"), kind = el<HTMLSelectElement>("kind");
const results = el<HTMLOListElement>("results");
el("search-status").textContent = `${index.length} openbare indexonderdelen beschikbaar. Kies een zoekterm.`;
function showResults() {
  const hits = search(query.value, audience.value as Audience, kind.value as "all" | "faq");
  results.replaceChildren();
  el("search-status").textContent = !query.value.trim() ? "Vul een zoekterm in." : hits.length ? `${hits.length} resultaat/resultaten. Alleen bestaande goedgekeurde tekst.` : "Geen passend antwoord gevonden. Probeer een ander woord of neem contact op met een medewerker.";
  for (const hit of hits) {
    const li = document.createElement("li"), tag = document.createElement("span"), h = document.createElement("h3"), a = document.createElement("a"), p = document.createElement("p");
    tag.className = "tag"; tag.textContent = hit.kind === "faq" ? "Goedgekeurd FAQ-antwoord" : "Bestaande pagina";
    a.href = hit.href; a.target = "_blank"; a.rel = "noopener"; a.textContent = hit.title;
    h.append(a); p.textContent = hit.kind === "faq" ? hit.text : hit.text.slice(0, 400) + (hit.text.length > 400 ? "…" : "");
    li.append(tag, h, p); results.append(li);
  }
}
el("search-form").addEventListener("submit", e => { e.preventDefault(); showResults(); });
el("clear-search").addEventListener("click", () => { query.value = ""; results.replaceChildren(); el("search-status").textContent = "Zoekterm gewist."; query.focus(); });
const title = el<HTMLInputElement>("article-title"), body = el<HTMLTextAreaElement>("article-body"), preview = el("article-preview");
function previewArticle() { renderArticle(preview, title.value.trim(), body.value.trim()); }
function restoreArticle() { title.value = original.title; body.value = original.text; previewArticle(); }
restoreArticle();
el("editor").addEventListener("submit", e => { e.preventDefault(); previewArticle(); el("editor-status").textContent = "Concept alleen op dit scherm bijgewerkt. Niet opgeslagen of gepubliceerd."; });
el("restore-article").addEventListener("click", () => { restoreArticle(); el("editor-status").textContent = "Oorspronkelijke openbare proeftekst hersteld."; });
el("export-article").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ status: "lokaal-proefconcept-niet-gepubliceerd", title: title.value, text: body.value }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob), a = document.createElement("a"); a.href = url; a.download = "zorgkompas-proefconcept.json"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  el("editor-status").textContent = "Lokaal conceptbestand aangeboden. Niets naar de server verzonden.";
});

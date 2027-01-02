import { ArrowUpRight, BookOpen, Flag, ShieldCheck, Sprout } from "lucide-react";
import React from "react";
import { useState } from "react";
import { Link } from "wouter";
import { pages } from "../content/site";
import { Footer, Header } from "../components/site/Shell";
import { AccessibilityTools } from "../components/accessibility/AccessibilityTools";
import { SubpageHero } from "../components/site/SubpageHero";
import "../components/site/StoryPage.css";

const storyPage = pages["/mijn-verhaal"];

const chapters = [
  {
    number: "01",
    title: "Waar het begon",
    paragraphs: [
      "Soms begint een nieuwe toekomst met een moeilijke keuze. In de periode voordat ik bij Zorgkompas Groep kwam, ging ik door een moeilijke tijd. Ik voelde mij vaak onzeker en had het idee dat ik er alleen voor stond. De stap naar een nieuwe omgeving vond ik spannend. Ik wist niet goed wat ik kon verwachten. Achteraf ben ik blij dat ik die stap heb gezet. Ik heb uiteindelijk meer voor mezelf leren kiezen.",
    ],
  },
  {
    number: "02",
    title: "Een plek waar ik mezelf mocht zijn",
    paragraphs: [
      "Vanaf het eerste moment vond ik het belangrijk dat er naar mij werd geluisterd. Ik voelde mij welkom en kreeg de ruimte om mezelf te zijn. In het begin moest ik wennen aan de begeleiding en aan alles wat nieuw was. Vertrouwen opbouwen kostte tijd. De begeleiders namen de tijd om mij te leren kennen en sloten aan bij wat ik nodig had. Ik merkte dat mijn verhaal serieus werd genomen. Dat hielp mij om mij steeds meer open te stellen. De persoonlijke gesprekken met de begeleiding waren daarbij waardevol.",
    ],
  },
  {
    number: "03",
    title: "Kleine stappen, grote veranderingen",
    paragraphs: [
      "Ik heb geleerd om meer voor mezelf op te komen. Ook probeer ik situaties minder snel volledig bij mezelf neer te leggen. Mijn zelfvertrouwen is nog steeds iets waaraan ik wil werken. Ik leer stap voor stap hoe ik met moeilijke momenten kan omgaan. Tegelijk merk ik dat ik vooruit ben gegaan. De begeleiding heeft mij geholpen om kleine stappen te herkennen en stil te staan bij wat al beter gaat. Ook de gewone, positieve momenten zijn belangrijk geweest.",
      "Ik begrijp dat het spannend kan zijn om ergens nieuw te beginnen. Het kan tijd kosten om te wennen en om vertrouwen op te bouwen. Geef jezelf die tijd. Een nieuwe plek kan ruimte bieden om jezelf te ontwikkelen en nieuwe stappen te zetten.",
    ],
  },
  {
    number: "04",
    title: "Mijn toekomst",
    paragraphs: [
      "Voor de toekomst wil ik blijven werken aan mijn zelfvertrouwen en aan mijn zelfstandigheid. Ik wil de adviezen en ervaringen uit de begeleiding meenemen naar de volgende fase van mijn leven. Mijn doel is om stap voor stap toe te werken naar een stabiele toekomst die bij mij past.",
    ],
  },
  {
    number: "05",
    title: "Wat ik tegen mijn vroegere zelf zou zeggen",
    paragraphs: ["Dat je niet iedereen moet vertrouwen."],
  },
] as const;

const developmentSteps = [
  { number: "01", title: "Vertrouwen opbouwen", text: "Ruimte krijgen om te wennen, te luisteren en jezelf te laten zien.", icon: ShieldCheck },
  { number: "02", title: "Eigen mogelijkheden ontdekken", text: "Leren opkomen voor jezelf en herkennen welke kleine stappen al lukken.", icon: Sprout },
  { number: "03", title: "Groeien naar zelfstandigheid", text: "Werken aan zelfvertrouwen en aan een stabiele toekomst die bij je past.", icon: Flag },
] as const;

const storyOptions = [
  {
    id: "mijn-weg",
    title: "Mijn weg",
    label: "Ervaringsverhaal",
    quote: "Ik heb geleerd dat ik niet altijd mezelf de schuld hoef te geven.",
    available: true,
    icon: BookOpen,
    chapters,
  },
  { id: "mijn-ontwikkeling", title: "Mijn ontwikkeling", label: "Binnenkort beschikbaar", available: false, icon: BookOpen },
  { id: "een-nieuwe-start", title: "Een nieuwe start", label: "Binnenkort beschikbaar", available: false, icon: BookOpen },
  { id: "mijn-toekomst", title: "Mijn toekomst", label: "Binnenkort beschikbaar", available: false, icon: BookOpen },
] as const;

export default function StoryPage() {
  const [selectedStoryId, setSelectedStoryId] = useState("mijn-weg");
  const selectedStory = storyOptions.find((story) => story.id === selectedStoryId) ?? storyOptions[0];
  const [firstChapter, ...remainingChapters] = selectedStory.available ? selectedStory.chapters : [];

  return (
    <div className="site-shell story-shell">
      <Header />
      <AccessibilityTools path="/mijn-verhaal" />
      <main id="main-content" className="story-page subpage" tabIndex={-1}>
        <SubpageHero
          page={storyPage}
          path="/mijn-verhaal"
          kicker="ERVARINGSVERHAAL | ZORGKOMPAS GROEP"
          showContinuation={false}
        />

        <section className="story-library" aria-labelledby="story-library-title">
          <div className="story-wide">
            <div className="story-library-heading">
              <div>
                <p className="story-kicker">Persoonlijke verhalen</p>
                <h2 id="story-library-title">Verhalen die richting geven.</h2>
              </div>
              <p>Iedere jongere bewandelt een eigen route. Lees het verhaal dat vandaag beschikbaar is en ontdek hoe kleine stappen verschil maken.</p>
            </div>
            <div className="story-tabs-wrap">
              <div className="story-tabs" role="tablist" aria-label="Kies een ervaringsverhaal">
                {storyOptions.map((story) => {
                  const Icon = story.icon;
                  const isSelected = selectedStory.id === story.id;
                  return (
                    <button
                      className={`story-tab${isSelected ? " is-selected" : ""}${!story.available ? " is-pending" : ""}`}
                      key={story.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-controls="selected-story"
                      onClick={() => setSelectedStoryId(story.id)}
                    >
                      <span className="story-tab-icon"><Icon size={19} strokeWidth={1.7} aria-hidden="true" /></span>
                      <span className="story-tab-copy"><strong>{story.title}</strong><small>{story.label}</small></span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {selectedStory.available && firstChapter ? (
          <>
            <section className="story-portrait" id="selected-story" role="tabpanel" aria-labelledby="story-library-title">
              <div className="story-wide story-portrait-grid">
                <aside className="story-feature-quote">
                  <span className="story-quote-mark" aria-hidden="true">“</span>
                  <blockquote>{selectedStory.quote}</blockquote>
                  <span className="story-accent-line" aria-hidden="true" />
                </aside>
                <div className="story-portrait-copy">
                  <p className="story-kicker">{selectedStory.label}</p>
                  <h2 id="story-portrait-title">{selectedStory.title}</h2>
                  <p className="story-story-label">{firstChapter.title}</p>
                  {firstChapter.paragraphs.map((paragraph) => <p className="story-body story-body--lead" key={paragraph}>{paragraph}</p>)}
                </div>
              </div>
            </section>

            <section className="story-chapters-section" aria-labelledby="story-chapters-title">
              <div className="story-wide story-section-intro">
                <p className="story-kicker">Het verhaal gaat verder</p>
                <h2 id="story-chapters-title">Ruimte om jezelf te worden.</h2>
              </div>
              <div className="story-wide story-chapters-list">
                {remainingChapters.map((chapter) => (
                  <article className="story-chapter" key={chapter.number}>
                    <div className="story-chapter-index" aria-hidden="true">{chapter.number}</div>
                    <div className="story-chapter-copy">
                      <p className="story-chapter-label">Hoofdstuk</p>
                      <h3>{chapter.title}</h3>
                      {chapter.paragraphs.map((paragraph, index) => <p className={index === 0 ? "story-body story-body--lead" : "story-body"} key={paragraph}>{paragraph}</p>)}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        ) : (
          <section className="story-empty" id="selected-story" role="tabpanel" aria-labelledby="story-library-title">
            <div className="story-wide">
              <p className="story-kicker">{selectedStory.label}</p>
              <h2>{selectedStory.title}</h2>
              <p>Dit ervaringsverhaal wordt later toegevoegd. Tot die tijd kun je het beschikbare verhaal hierboven lezen.</p>
            </div>
          </section>
        )}

        <section className="story-development" aria-labelledby="story-development-title">
          <div className="story-wide story-development-head">
            <div>
              <p className="story-kicker">Mijn ontwikkeling</p>
              <h2 id="story-development-title">Stap voor stap vooruit.</h2>
            </div>
            <p className="story-development-dek">Een route die ontstaat door vertrouwen, ruimte en kleine stappen naar zelfstandigheid.</p>
          </div>
          <div className="story-wide story-development-track">
            {developmentSteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <article className="story-development-step" key={step.number}>
                  <div className="story-development-icon"><Icon size={27} strokeWidth={1.6} aria-hidden="true" /></div>
                  {index < developmentSteps.length - 1 && <span className="story-development-line" aria-hidden="true" />}
                  <p className="story-step-number">{step.number}</p>
                  <h3>{step.title}</h3>
                  <p className="story-body">{step.text}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="story-final-quote" aria-label="Afsluitende uitspraak">
          <div className="story-wide">
            <blockquote>“Ik heb geleerd om niet iedereen te vertrouwen.”</blockquote>
          </div>
        </section>

        <section className="story-closing" aria-labelledby="story-closing-title">
          <div className="story-wide story-closing-grid">
            <div>
              <p className="story-kicker">Tot slot</p>
              <h2 id="story-closing-title">Iedere jongere heeft een eigen verhaal.</h2>
            </div>
            <div className="story-closing-action">
              <p>Wij helpen bouwen aan een toekomst waarin mogelijkheden centraal staan.</p>
              <Link href="/contact" className="story-contact-link">Neem contact op <ArrowUpRight size={17} aria-hidden="true" /></Link>
            </div>
          </div>
        </section>

        <footer className="story-privacy">
          <div className="story-wide story-privacy-inner">
            <p className="story-privacy-label">ERVARINGSVERHAAL | ZORGKOMPAS GROEP</p>
            <p>Dit ervaringsverhaal geeft een inkijkje in de persoonlijke ontwikkeling van een jongere binnen Zorgkompas Groep. Om de privacy te beschermen, zijn persoonsgegevens en herkenbare details weggelaten.</p>
          </div>
        </footer>
      </main>
      <Footer />
    </div>
  );
}

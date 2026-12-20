import { ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { pages } from "../content/site";
import { Footer, Header } from "../components/site/Shell";
import { SubpageHero } from "../components/site/SubpageHero";
import "../components/site/StoryPage.css";

const storyPage = pages["/mijn-verhaal"];

const chapters = [
  {
    number: "01",
    title: "Waar het begon",
    paragraphs: [
      "Soms begint een nieuwe toekomst met een moeilijke keuze. Voor mijn start bij de begeleiding ging ik door een moeilijke periode. Ik voelde mij vaak onzeker en had het idee dat ik er alleen voor stond. De stap naar een nieuwe omgeving vond ik spannend. Ik wist niet goed wat ik kon verwachten. Achteraf ben ik blij dat ik die stap heb gezet. Ik heb uiteindelijk meer voor mezelf leren kiezen.",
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
  { number: "01", title: "Vertrouwen opbouwen", text: "Ruimte krijgen om te wennen, te luisteren en jezelf te laten zien." },
  { number: "02", title: "Eigen mogelijkheden ontdekken", text: "Leren opkomen voor jezelf en herkennen welke kleine stappen al lukken." },
  { number: "03", title: "Groeien naar zelfstandigheid", text: "Werken aan zelfvertrouwen en aan een stabiele toekomst die bij je past." },
] as const;

export default function StoryPage() {
  return (
    <div className="site-shell story-shell">
      <Header />
      <main id="main-content" className="story-page subpage" tabIndex={-1}>
        <SubpageHero
          page={storyPage}
          path="/mijn-verhaal"
          kicker="ERVARINGSVERHAAL | ZORGKOMPAS GROEP"
          showContinuation={false}
        />

        <section className="story-intro" aria-labelledby="story-intro-title">
          <div className="story-wide story-intro-grid">
            <div className="story-intro-index" aria-hidden="true">01<span>/05</span></div>
            <div className="story-intro-copy">
              <p className="story-kicker">Een persoonlijk portret</p>
              <h2 id="story-intro-title">Ontwikkeling begint wanneer je jezelf weer ruimte geeft.</h2>
              <blockquote className="story-quote">“Ik heb geleerd dat ik niet altijd mezelf de schuld hoef te geven.”</blockquote>
            </div>
          </div>
        </section>

        <section className="story-content" aria-labelledby="story-content-title">
          <div className="story-wide story-content-head">
            <p className="story-kicker">Het verhaal</p>
            <h2 id="story-content-title">Kleine stappen die betekenis krijgen.</h2>
          </div>
          <div className="story-chapters">
            {chapters.map((chapter) => (
              <article className="story-chapter" key={chapter.number}>
                <p className="story-chapter-number">{chapter.number}</p>
                <div className="story-chapter-copy">
                  <h3>{chapter.title}</h3>
                  {chapter.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="story-development" aria-labelledby="story-development-title">
          <div className="story-wide story-development-layout">
            <div className="story-development-intro">
              <p className="story-kicker">Persoonlijke ontwikkeling</p>
              <h2 id="story-development-title">Een route die stap voor stap ontstaat.</h2>
            </div>
            <div className="story-development-steps">
              {developmentSteps.map((step) => (
                <article className="story-development-step" key={step.number}>
                  <p className="story-step-number">{step.number}</p>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="story-quote-section" aria-label="Afsluitende uitspraak">
          <div className="story-wide story-quote-layout">
            <span className="story-quote-mark" aria-hidden="true">“</span>
            <blockquote className="story-quote story-quote--closing">Dat je niet iedereen moet vertrouwen.</blockquote>
          </div>
        </section>

        <section className="story-closing" aria-labelledby="story-closing-title">
          <div className="story-wide story-closing-inner">
            <p className="story-kicker">Tot slot</p>
            <h2 id="story-closing-title">
              <span className="story-closing-lead">Iedere jongere heeft een eigen verhaal.</span>
              <span className="story-closing-support">Wij helpen bouwen aan een toekomst waarin mogelijkheden centraal staan.</span>
            </h2>
            <Link href="/contact" className="story-contact-link">Neem contact op <ArrowUpRight size={17} aria-hidden="true" /></Link>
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

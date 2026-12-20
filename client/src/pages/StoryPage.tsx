import { ArrowRight, Compass, HeartHandshake, Quote } from "lucide-react";
import { Link } from "wouter";
import { Footer, Header } from "../components/site/Shell";
import "../components/site/StoryPage.css";

const chapters = [
  {
    number: "01",
    title: "Mijn verhaal",
    text: "Soms begint een nieuwe toekomst met een moeilijke keuze. Voor mijn start bij de begeleiding ging ik door een moeilijke periode. Ik voelde mij vaak onzeker en had het idee dat ik er alleen voor stond. De stap naar een nieuwe omgeving vond ik spannend. Ik wist niet goed wat ik kon verwachten. Achteraf ben ik blij dat ik die stap heb gezet. Ik heb uiteindelijk meer voor mezelf leren kiezen.",
  },
  {
    number: "02",
    title: "Een plek waar ik mezelf mocht zijn",
    text: "Vanaf het eerste moment vond ik het belangrijk dat er naar mij werd geluisterd. Ik voelde mij welkom en kreeg de ruimte om mezelf te zijn. In het begin moest ik wennen aan de begeleiding en aan alles wat nieuw was. Vertrouwen opbouwen kostte tijd. De begeleiders namen de tijd om mij te leren kennen en sloten aan bij wat ik nodig had. Ik merkte dat mijn verhaal serieus werd genomen. Dat hielp mij om mij steeds meer open te stellen. De persoonlijke gesprekken met de begeleiding waren daarbij waardevol.",
  },
  {
    number: "03",
    title: "Kleine stappen, grote veranderingen",
    text: "Ik heb geleerd om meer voor mezelf op te komen. Ook probeer ik situaties minder snel volledig bij mezelf neer te leggen. Mijn zelfvertrouwen is nog steeds iets waaraan ik wil werken. Ik leer stap voor stap hoe ik met moeilijke momenten kan omgaan. Tegelijk merk ik dat ik vooruit ben gegaan. De begeleiding heeft mij geholpen om kleine stappen te herkennen en stil te staan bij wat al beter gaat. Ook de gewone, positieve momenten zijn belangrijk geweest.",
  },
  {
    number: "04",
    title: "Mijn advies aan andere jongeren",
    text: "Ik begrijp dat het spannend kan zijn om ergens nieuw te beginnen. Het kan tijd kosten om te wennen en om vertrouwen op te bouwen. Geef jezelf die tijd. Een nieuwe plek kan ruimte bieden om jezelf te ontwikkelen en nieuwe stappen te zetten.",
  },
  {
    number: "05",
    title: "Mijn toekomst",
    text: "Voor de toekomst wil ik blijven werken aan mijn zelfvertrouwen en aan mijn zelfstandigheid. Ik wil de adviezen en ervaringen uit de begeleiding meenemen naar de volgende fase van mijn leven. Mijn doel is om stap voor stap toe te werken naar een stabiele toekomst die bij mij past.",
  },
  {
    number: "06",
    title: "Wat ik tegen mijn vroegere zelf zou zeggen",
    text: "Dat je niet iedereen moet vertrouwen.",
  },
] as const;

export default function StoryPage() {
  return (
    <div className="site-shell story-shell">
      <Header />
      <main id="main-content" className="story-page" tabIndex={-1}>
        <section className="story-hero" aria-labelledby="story-title">
          <div className="story-hero-media">
            <img
              src="/images/heroes/mijn-verhaal-hero.webp"
              alt="Jongere met rugzak op weg door een groen landschap"
              width="1672"
              height="941"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </div>
          <div className="story-hero-route" aria-hidden="true" />
          <div className="story-container story-hero-grid">
            <div>
              <p className="story-overline"><Compass size={17} aria-hidden="true" /> Ervaringsverhaal</p>
              <h1 id="story-title">Mijn verhaal.<br />Mijn ontwikkeling.<br />Mijn toekomst.</h1>
              <p className="story-hero-intro">Achter iedere jongere zit een eigen verhaal. Ontdek hoe vertrouwen, persoonlijke aandacht en begeleiding kunnen bijdragen aan een nieuwe toekomst.</p>
            </div>
            <div className="story-hero-note" aria-label="Kern van het verhaal">
              <HeartHandshake size={30} aria-hidden="true" />
              <span>Een verhaal over ruimte krijgen, kleine stappen zetten en opnieuw leren vertrouwen op jezelf.</span>
            </div>
          </div>
        </section>

        <section className="story-lead" aria-labelledby="story-lead-title">
          <div className="story-container story-lead-grid">
            <div>
              <p className="story-overline story-overline--dark">Een eigen stem</p>
              <h2 id="story-lead-title">Ontwikkeling begint wanneer je jezelf weer ruimte geeft.</h2>
            </div>
            <blockquote className="story-quote">
              <Quote size={24} aria-hidden="true" />
              <p>“Ik heb geleerd dat ik niet altijd mezelf de schuld hoef te geven.”</p>
            </blockquote>
          </div>
        </section>

        <section className="story-chapters" aria-labelledby="story-chapters-title">
          <div className="story-container">
            <div className="story-section-heading">
              <p className="story-overline story-overline--dark">Het verhaal</p>
              <h2 id="story-chapters-title">Kleine stappen die betekenis krijgen.</h2>
            </div>
            <div className="story-timeline">
              {chapters.map((chapter) => (
                <article className="story-chapter" key={chapter.number}>
                  <div className="story-chapter-marker" aria-hidden="true"><span>{chapter.number}</span></div>
                  <div className="story-chapter-copy">
                    <p className="story-chapter-number">Hoofdstuk {chapter.number}</p>
                    <h3>{chapter.title}</h3>
                    <p>{chapter.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="story-closing" aria-labelledby="story-closing-title">
          <div className="story-container story-closing-inner">
            <p className="story-overline">Tot slot</p>
            <h2 id="story-closing-title">Iedere jongere heeft een eigen verhaal. Iedere stap vooruit verdient aandacht.</h2>
            <Link href="/contact" className="story-button">Neem contact op <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

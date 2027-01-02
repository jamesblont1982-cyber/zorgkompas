import { ArrowUpRight, Compass } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { robotsDirectives } from "@shared/indexing";
import { Footer, Header } from "../components/site/Shell";
import { CookiePolicy } from "../components/site/CookiePolicy";
import { useRouteFocus } from "../components/site/useRouteFocus";
import { VacancyCards } from "../components/site/Vacancies";
import { HomeRenewal } from "../components/site/HomeRenewal";
import { SiteSearch } from "../components/search/SiteSearch";
import {
  EighteenContent,
  KnowledgeArticleContent,
  KnowledgeContent,
} from "../components/site/Knowledge";
import { FactsheetLink } from "../components/site/Downloads";
import { InformationDocumentsContent } from "../components/site/InformationDocuments";
import { ContactContent } from "../components/site/Contact";
import { CareComparison } from "../components/site/Guidance";
import { DayContent, TeamContent } from "../components/site/Experience";
import { AdmissionRoute } from "../components/site/UserJourney";
import { AudienceGuideContent } from "../components/site/AudienceGuide";
import { ProfessionalsContent } from "../components/site/ProfessionalQuality";
import { MobileBottomNav } from "../components/site/MobileBottomNav";
import { ResponsiveRail } from "../components/site/ResponsiveRail";
import { SubpageHero } from "../components/site/SubpageHero";
import "../components/site/Refinement.css";
import "../components/site/Responsive.css";
import { pageSchema } from "../content/page-schema";
import {
  LocationDetail,
  LocationsOverview,
} from "../components/site/Locations";
import { woonlocaties } from "../content/locations";
import { knowledgeDirectoryCategories } from "../content/knowledge-directory";
import { contactPrompts, formalPaths } from "../content/contact";
import {
  care,
  homeFaq,
  careAudience,
  pages,
  site,
  type Page,
  type Topic,
} from "../content/site";

function ActionLink({
  href,
  children,
  dark = false,
}: {
  href: string;
  children: React.ReactNode;
  dark?: boolean;
}) {
  const className = `text-link${dark ? " text-link-light" : ""}`;
  return href.startsWith("/") ? (
    <Link href={href} className={className}>
      {children}
      <ArrowUpRight size={17} aria-hidden="true" />
    </Link>
  ) : (
    <a
      href={href}
      className={className}
      {...(href.startsWith("https:")
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
    >
      {children}
      <ArrowUpRight size={17} aria-hidden="true" />
    </a>
  );
}

function Faq({
  items = homeFaq,
  formal = false,
}: {
  items?: { question: string; answer: string }[];
  formal?: boolean;
}) {
  return (
    <section className="faq-section" aria-labelledby="faq-title">
      <div className="faq-intro">
        <span className="eyebrow">Goed om te weten</span>
        <h2 id="faq-title">Veelgestelde vragen</h2>
        <ActionLink href="/contact">
          {formal ? "Stel uw vraag" : "Stel je vraag"}
        </ActionLink>
      </div>
      <div className="faq-list">
        {items.map(item => (
          <details key={item.question}>
            <summary>
              {item.question}
              <span aria-hidden="true">+</span>
            </summary>
            <div>
              <p>{item.answer}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

function ContactBanner({ path = "/" }: { path?: string }) {
  const prompt = contactPrompts[path] || {
    heading: "Vragen over begeleiding?",
    label: formalPaths.has(path) ? "Stel uw vraag" : "Stel je vraag",
  };
  return (
    <section className="contact-banner">
      <div className="container contact-banner-inner">
        <div>
          <h2>{prompt.heading}</h2>
        </div>
        <div className="contact-banner-actions">
          <Link href="/contact" className="button button-teal">
            {prompt.label} <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function HomePage() {
  return <HomeRenewal />;
}

function scheduleNonCriticalLoad(load: () => void) {
  type IdleCapableWindow = Window & {
    requestIdleCallback?: (
      callback: () => void,
      options?: { timeout: number }
    ) => number;
    cancelIdleCallback?: (handle: number) => void;
  };
  const idleWindow = window as IdleCapableWindow;
  let completed = false;
  const run = () => {
    if (completed) return;
    completed = true;
    load();
  };
  const fallback = window.setTimeout(run, 1200);
  if (idleWindow.requestIdleCallback) {
    const handle = idleWindow.requestIdleCallback(run, { timeout: 1000 });
    return () => {
      completed = true;
      window.clearTimeout(fallback);
      idleWindow.cancelIdleCallback?.(handle);
    };
  }
  return () => {
    completed = true;
    window.clearTimeout(fallback);
  };
}

function DeferredAccessibilityTools({ path }: { path: string }) {
  const [Component, setComponent] = useState<React.ComponentType<{ path: string }> | null>(null);
  useEffect(() => {
    const cancel = scheduleNonCriticalLoad(() => {
      void import("../components/accessibility/AccessibilityTools").then(module =>
        setComponent(() => module.AccessibilityTools)
      ).catch(() => undefined);
    });
    return cancel;
  }, []);
  return Component ? <Component path={path} /> : <div className="site-tools-placeholder" aria-hidden="true" />;
}

function DeferredAssistant() {
  const [Component, setComponent] = useState<React.ComponentType | null>(null);
  useEffect(() => {
    const cancel = scheduleNonCriticalLoad(() => {
      void import("../components/assistant/ZorgkompasAssistant").then(module =>
        setComponent(() => module.ZorgkompasAssistant)
      ).catch(() => undefined);
    });
    return cancel;
  }, []);
  return Component ? <Component /> : null;
}

function TopicCards({ topics, swipe = false, label }: { topics: Topic[]; swipe?: boolean; label: string }) {
  const className = `topic-grid${topics.length >= 4 && topics.length % 2 === 0 ? " zk-topic-grid-balanced" : ""}`;
  const cards = topics.map((topic, index) => (
    <article className="topic-card" key={topic.title}>
      <span className="card-number">0{index + 1}</span>
      <h3>{topic.title}</h3>
      <p>{topic.text}</p>
      {topic.href && <ActionLink href={topic.href}>{topic.label || "Meer informatie"}</ActionLink>}
    </article>
  ));
  return (
    swipe && topics.length > 2
      ? <ResponsiveRail className={className} label={label}>{cards}</ResponsiveRail>
      : <div className={className}>{cards}</div>
  );
}

function SourceLinks({
  sources,
  formal = false,
}: {
  sources?: Page["sources"];
  formal?: boolean;
}) {
  if (!sources?.length) return null;
  return (
    <p className="source-note">
      Algemene landelijke informatie:{" "}
      {sources.map((source, index) => (
        <span key={source.href}>
          {index > 0 && " · "}
          <a href={source.href} target="_blank" rel="noopener noreferrer">
            {source.label}
          </a>
        </span>
      ))}
      .{" "}
      {formal
        ? "Bespreek uw zorgroute met uw gemeente of verwijzer."
        : "Bespreek jouw zorgroute met je gemeente of verwijzer."}
    </p>
  );
}

function StandardContent({ page, path }: { page: Page; path: string }) {
  const topicHeading: Record<string, string> = {
    "/24-uursbegeleiding": "Woonplekken en begeleiding",
    "/ambulante-begeleiding": "Waar je aan kunt werken",
    "/wonen-en-studios": "Vergelijk onze woonplekken",
    "/over-ons": "Wat ons richting geeft",
    "/werkwijze": "Van een doel naar dagelijkse stappen",
    "/voor-jongeren": "Jouw vragen, jouw volgende stap",
    "/voor-ouders": "Uw rol en de afspraken rondom de jongere",
    "/aanmelden": "Zo begint het contact",
    "/privacy": "Uw privacyvragen",
    "/klachten": "Welke route past bij uw klacht?",
    "/toegankelijkheid": "Hulp bij het gebruiken van deze website",
  };
  return (
    <>
      {path === "/aanmelden" && <AdmissionRoute />}
      {page.bodyTitle && (
        <div className="body-intro">
          <h2>{page.bodyTitle}</h2>
          <div>
            {page.paragraphs?.map(paragraph => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      )}
      {path === "/werken-bij" && <VacancyCards />}
      {path === "/zorg-en-begeleiding" ? (
        <>
          <CareComparison />
          <div className="care-detail-note">
            <p>
              Wonen in een dorpse omgeving of dichtbij de Arnhemse binnenstad?
              Vergelijk de indeling en omgeving van De Linde en De Eik.
            </p>
            <ActionLink href="/locaties">Vergelijk de woonlocaties</ActionLink>
          </div>
        </>
      ) : path === "/aanmelden" ? null : (
        page.topics && (
          <>
            {(page.topicsTitle || topicHeading[path]) && (
              <h2 className="zk-topic-heading">
                {page.topicsTitle || topicHeading[path]}
              </h2>
            )}
            <TopicCards topics={page.topics} label={page.topicsTitle || topicHeading[path] || "Onderwerpen"}
              swipe={["/24-uursbegeleiding", "/ambulante-begeleiding", "/wonen-en-studios", "/over-ons", "/werkwijze"].includes(path)} />
          </>
        )
      )}
      {[
        "/24-uursbegeleiding",
        "/ambulante-begeleiding",
        "/wonen-en-studios",
      ].includes(path) && (
        <div className="related-care">
          <h2>Meer over onze begeleiding</h2>
          {care
            .filter(item => item.href !== path)
            .map(item => (
              <ActionLink key={item.href} href={item.href}>
                {item.title}
              </ActionLink>
            ))}
          {path !== "/wonen-en-studios" && (
            <ActionLink href="/wonen-en-studios">
              Een kamer of studio: onze woonplekken
            </ActionLink>
          )}
        </div>
      )}
      {["/over-ons", "/werkwijze", "/voor-jongeren", "/voor-ouders"].includes(
        path
      ) && (
        <nav
          className="zk-page-next"
          aria-label="Meer over het dagelijks begeleiden"
        >
          <ActionLink href="/een-dag-bij-zorgkompas">
            Een dag bij Zorgkompas
          </ActionLink>
          <ActionLink href="/ons-team">Ons team en deskundigheid</ActionLink>
          <ActionLink href="/locaties">Onze woonlocaties</ActionLink>
          {path !== "/over-ons" && (
            <ActionLink href="/over-ons">Over Zorgkompas Groep</ActionLink>
          )}
          {path === "/over-ons" && (
            <ActionLink href="/voor-verwijzers">
              Voor verwijzers en gemeenten
            </ActionLink>
          )}
        </nav>
      )}
      {page.faq && <Faq items={page.faq} formal={formalPaths.has(path)} />}
      <SourceLinks sources={page.sources} formal={formalPaths.has(path)} />
      {["/voor-jongeren", "/voor-ouders", "/aanmelden"].includes(path) && (
        <aside className="zk-inline-resource">
          <Compass size={23} aria-hidden="true" />
          <div>
            <strong>Bijna 18 of al volwassen?</strong>
            <p>
              Lees wat je samen kunt voorbereiden rond wonen, geldzaken en
              passende ondersteuning.
            </p>
            <Link href="/18-jaar-en-dan" className="text-link">
              18 jaar en dan? <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </aside>
      )}
      {path === "/aanmelden" && <FactsheetLink />}
    </>
  );
}

function Subpage({ page, path, knowledgeCategoryId }: { page: Page; path: string; knowledgeCategoryId?: string }) {
  const isMissing = path === "/404";
  const isCare24 = path === "/24-uursbegeleiding";
  const isEighteen = path === "/18-jaar-en-dan";
  const isKnowledgeArticle = path.startsWith("/kennisplein/") && !knowledgeCategoryId;
  const location = woonlocaties.find(item => item.href === path);
  return (
    <main
      id="main-content"
      className={`subpage${path === "/werken-bij" ? " vacancies-page" : ""}${isCare24 ? " care24-page" : ""}${isEighteen ? " eighteen-page" : ""}${location ? ` location-page location-page-${location.id}` : ""}`}
      tabIndex={-1}
    >
      <SubpageHero
        page={page}
        path={path}
        locationBreadcrumb={Boolean(location)}
        actions={isCare24 ? (
          <>
            <Link href="/contact" className="button button-teal">
              Bespreek of deze woonvorm past
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <ActionLink href="/aanmelden">Zo werkt aanmelden</ActionLink>
          </>
        ) : undefined}
        showContinuation={!isKnowledgeArticle}
      />
      <div className="container sub-content">
        {isMissing ? (
          <div className="missing-page">
            <Link href="/" className="button button-dark">
              Naar de homepage <ArrowUpRight size={17} />
            </Link>
            <ActionLink href="/zorg-en-begeleiding">
              Bekijk ons zorgaanbod
            </ActionLink>
          </div>
        ) : path === "/cookiebeleid" ? (
          <CookiePolicy />
        ) : path === "/contact" ? (
          <ContactContent />
        ) : path === "/zoeken" ? (
          <SiteSearch />
        ) : path === "/18-jaar-en-dan" ? (
          <EighteenContent />
        ) : path.startsWith("/kennisplein/") && !knowledgeCategoryId ? (
          <KnowledgeArticleContent path={path} />
        ) : path === "/kennisplein" || knowledgeCategoryId ? (
          <KnowledgeContent categoryId={knowledgeCategoryId} />
        ) : path === "/informatie-documenten" ? (
          <InformationDocumentsContent />
        ) : path === "/voor-verwijzers" ? (
          <>
            <ProfessionalsContent />
            <SourceLinks sources={page.sources} formal />
          </>
        ) : path === "/voor-jongeren" ? (
          <AudienceGuideContent mode="youth" />
        ) : path === "/voor-ouders" ? (
          <AudienceGuideContent mode="parents" />
        ) : path === "/een-dag-bij-zorgkompas" ? (
          <DayContent />
        ) : path === "/ons-team" ? (
          <TeamContent />
        ) : path === "/locaties" ? (
          <LocationsOverview />
        ) : location ? (
          <LocationDetail location={location} />
        ) : (
          <StandardContent page={page} path={path} />
        )}
      </div>
      {![
        "/contact",
        "/aanmelden",
        "/werken-bij",
        "/404",
        "/privacy",
        "/cookiebeleid",
        "/klachten",
        "/toegankelijkheid",
        "/zoeken",
        "/kennisplein",
        ...Array.from({ length: 6 }, (_, index) => [
          "/kennisplein/wat-is-jeugdzorg",
          "/kennisplein/wanneer-begeleiding-jongere",
          "/kennisplein/begeleid-wonen-jongeren",
          "/kennisplein/aanmelding-jeugdzorg",
          "/kennisplein/jeugdhulp-of-jeugdzorg",
          "/kennisplein/begeleiding-18-tot-23-jaar",
        ][index]),
        "/voor-jongeren",
        "/voor-ouders",
        ...woonlocaties.map(item => item.href),
      ].includes(path) && <ContactBanner path={path} />}
    </main>
  );
}

export default function Home() {
  const [location] = useLocation();
  const categoryMatch = location.match(/^\/kennisplein\/(categorie-[1-8])$/);
  const category = categoryMatch
    ? knowledgeDirectoryCategories.find(item => item.id === categoryMatch[1])
    : undefined;
  const path = pages[location] || category ? location : "/404";
  const page = category
    ? {
        ...pages["/kennisplein"],
        title: `${category.title} | Kennisplein | Zorgkompas Groep`,
        description: category.description,
        eyebrow: "Kennisplein",
        heading: category.title,
        intro: category.description,
      }
    : pages[path] || pages["/404"];
  useRouteFocus(path);
  useEffect(() => {
    document.title = page.title;
    const set = (selector: string, value: string) =>
      document.querySelector(selector)?.setAttribute("content", value);
    set('meta[name="description"]', page.description);
    set('meta[property="og:title"]', page.title);
    set('meta[property="og:description"]', page.description);
    set('meta[property="og:url"]', `${site.origin}${path}`);
    set('meta[name="twitter:title"]', page.title);
    set('meta[name="twitter:description"]', page.description);
    set(
      'meta[name="robots"]',
      robotsDirectives(
        site.origin,
        {
          isProduction: import.meta.env.PROD,
          requestOrigin: window.location.origin,
        },
        path === "/404" ? 404 : 200
      )
    );
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute("href", `${site.origin}${path}`);
    const previousSchema = document.querySelector('script[data-seo="page"]');
    if (path === "/404") previousSchema?.remove();
    else {
      const script = previousSchema || document.createElement("script");
      script.setAttribute("type", "application/ld+json");
      script.setAttribute("data-seo", "page");
      script.textContent = JSON.stringify(pageSchema(path));
      if (!previousSchema) document.head.appendChild(script);
    }
  }, [path, page]);
  return (
    <div className="site-shell">
      <Header />
      <DeferredAccessibilityTools path={path} />
      {path === "/" ? (
        <HomePage />
      ) : (
        <Subpage key={path} page={page} path={path} knowledgeCategoryId={category?.id} />
      )}
      <Footer />
      <MobileBottomNav />
      <DeferredAssistant />
    </div>
  );
}

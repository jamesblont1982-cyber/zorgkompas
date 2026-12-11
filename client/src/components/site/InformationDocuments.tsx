import React from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  FileText,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Link } from "wouter";
import {
  informationCategories,
  informationIntro,
  type InformationCategory,
  type InformationLink,
} from "../../content/information-documents";
import "./information-documents.css";

const categoryIcons = {
  youth: Users,
  family: Users,
  rights: ShieldCheck,
  documents: FileText,
};

function CategoryIcon({ category }: { category: InformationCategory }) {
  const Icon = categoryIcons[category.icon];
  return <Icon size={24} aria-hidden="true" />;
}

const linkKindLabels = {
  external: "Externe website",
  internal: "Zorgkompas-pagina",
  download: "PDF-document",
} as const;

function InformationLink({ item }: { item: InformationLink }) {
  const content = (
    <>
      <div>
        <span className="zk-information-kind">
          {linkKindLabels[item.kind]}
        </span>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <span className="zk-information-link-label">
          {item.label}
          <ArrowUpRight size={16} aria-hidden="true" />
        </span>
      </div>
      {item.kind === "download" ? (
        <FileText size={20} aria-hidden="true" />
      ) : (
        <ArrowUpRight size={20} aria-hidden="true" />
      )}
    </>
  );

  if (item.kind === "internal") {
    return (
      <Link
        className="zk-information-card"
        href={item.href}
        aria-label={`${item.title}, ${linkKindLabels[item.kind]}`}
      >
        {content}
      </Link>
    );
  }

  return (
    <a
      className="zk-information-card"
      href={item.href}
      target={item.kind === "external" ? "_blank" : undefined}
      rel={item.kind === "external" ? "noopener noreferrer" : undefined}
      aria-label={`${item.title}, ${linkKindLabels[item.kind]}`}
      {...(item.kind === "download" ? { download: true } : {})}
    >
      {content}
    </a>
  );
}

function InformationSlider({
  label,
  itemCount,
  children,
}: {
  label: string;
  itemCount: number;
  children: React.ReactNode;
}) {
  const sliderRef = React.useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = React.useState(0);

  React.useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) return;

    const updateIndex = () => {
      const firstCard = slider.firstElementChild as HTMLElement | null;
      if (!firstCard) return;
      const gap = Number.parseFloat(getComputedStyle(slider).columnGap) || 10;
      const step = firstCard.getBoundingClientRect().width + gap;
      setActiveIndex(Math.min(itemCount - 1, Math.round(slider.scrollLeft / step)));
    };

    slider.addEventListener("scroll", updateIndex, { passive: true });
    window.addEventListener("resize", updateIndex);
    return () => {
      slider.removeEventListener("scroll", updateIndex);
      window.removeEventListener("resize", updateIndex);
    };
  }, [itemCount]);

  const move = (direction: -1 | 1) => {
    sliderRef.current?.scrollBy({
      left: direction * (sliderRef.current.clientWidth * 0.8),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  const goTo = (index: number) => {
    const slider = sliderRef.current;
    const firstCard = slider?.firstElementChild as HTMLElement | null;
    if (!slider || !firstCard) return;
    const gap = Number.parseFloat(getComputedStyle(slider).columnGap) || 10;
    slider.scrollTo({
      left: index * (firstCard.getBoundingClientRect().width + gap),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  return (
    <div className="zk-information-slider">
      <div className="zk-information-slider-controls" aria-label={`${label} bedienen`}>
        <span>Veeg voor meer</span>
        <button type="button" onClick={() => move(-1)} aria-label={`Vorige kaart: ${label}`}>
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => move(1)} aria-label={`Volgende kaart: ${label}`}>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="zk-information-links" ref={sliderRef} tabIndex={0} aria-label={label}
        onKeyDown={event => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault(); move(event.key === "ArrowLeft" ? -1 : 1);
          }
          if (event.key === "Home" || event.key === "End") {
            event.preventDefault(); goTo(event.key === "Home" ? 0 : itemCount - 1);
          }
        }}>
        {children}
      </div>
      <div className="zk-information-slider-dots" aria-label={`${label} positie`}>
        {Array.from({ length: itemCount }, (_, index) => (
          <button
            key={index}
            className={index === activeIndex ? "is-active" : undefined}
            type="button"
            onClick={() => goTo(index)}
            aria-label={`Ga naar kaart ${index + 1} van ${itemCount}`}
            aria-current={index === activeIndex ? "step" : undefined}
          />
        ))}
      </div>
    </div>
  );
}

export function InformationDocumentsContent() {
  return (
    <div className="zk-information-documents">
      <section className="zk-information-intro" aria-labelledby="information-intro-title">
        <div className="zk-information-intro-mark" aria-hidden="true">
          <BookOpen size={28} />
        </div>
        <div>
          <h2 id="information-intro-title">Informatie die u verder helpt</h2>
          {informationIntro.map(paragraph => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <nav className="zk-information-toc" aria-label="Op deze pagina">
        {informationCategories.map((category, index) => (
          <a href={`#${category.id}`} key={category.id}>
            <span aria-hidden="true">0{index + 1}</span>
            {category.title}
          </a>
        ))}
      </nav>

      <div className="zk-information-categories">
        {informationCategories.map(category => (
          <section
            className="zk-information-category"
            id={category.id}
            key={category.id}
            aria-labelledby={`${category.id}-title`}
            tabIndex={-1}
          >
            <div className="zk-information-category-heading">
              <div className="zk-information-category-icon">
                <CategoryIcon category={category} />
              </div>
              <div>
                <span className="eyebrow">Informatiepunt</span>
                <h2 id={`${category.id}-title`}>{category.title}</h2>
                <p>{category.description}</p>
              </div>
            </div>
            <InformationSlider
              label={category.title}
              itemCount={category.links.length}
            >
              {category.links.map(item => (
                <InformationLink item={item} key={item.href} />
              ))}
            </InformationSlider>
          </section>
        ))}
      </div>

      <aside className="zk-information-note" aria-label="Belangrijke informatie">
        <ShieldCheck size={22} aria-hidden="true" />
        <p>
          Externe websites hebben hun eigen inhoud, voorwaarden en privacyregels.
          De links op deze pagina zijn bedoeld als wegwijzer naar algemene
          informatie. Deel geen BSN, dossier of medische informatie via gewone
          e-mail of WhatsApp.
        </p>
      </aside>
    </div>
  );
}

import React from "react";
import { ArrowUpRight, BusFront, MapPin, type LucideIcon } from "lucide-react";

type Photo = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  author: string;
  sourceHref: string;
  license: string;
  licenseHref: string;
};

type EnvironmentContent = {
  heading: string;
  intro: string;
  topics: { title: string; text: string }[];
  localSources: { label: string; href: string }[];
  transit: {
    heading: string;
    text: string;
    note: string;
    plannerHref: string;
    routeHref: string;
  };
};

type Props = {
  place: "babberich" | "arnhem";
  content: EnvironmentContent;
  icons: LucideIcon[];
  areaPhoto: Photo;
  transitPhoto: Photo;
  transitLinkLabel: string;
};

function EnvironmentPhoto({ photo }: { photo: Photo }) {
  return (
    <figure className="environment-photo">
      <img
        src={photo.src}
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        loading="lazy"
        decoding="async"
      />
      <figcaption>
        <span>{photo.caption}</span>
        <span>
          Foto:{" "}
          <a href={photo.sourceHref} target="_blank" rel="noopener noreferrer">
            {photo.author}
          </a>
          {" · "}
          <a href={photo.licenseHref} target="_blank" rel="noopener noreferrer">
            {photo.license}
          </a>
          {" · Verkleind, geen uitsnede."}
        </span>
      </figcaption>
    </figure>
  );
}

export function LocationEnvironment({
  place,
  content,
  icons,
  areaPhoto,
  transitPhoto,
  transitLinkLabel,
}: Props) {
  const { heading, intro, topics, localSources, transit } = content;
  const titleId = `${place}-environment-title`;
  return (
    <section className={`${place}-environment`} aria-labelledby={titleId}>
      <div className="environment-heading">
        <span className="eyebrow">De buurt leren kennen</span>
        <h2 id={titleId}>{heading}</h2>
        <p>{intro}</p>
      </div>
      <div className="environment-local">
        <EnvironmentPhoto photo={areaPhoto} />
        <div className="environment-topics">
          {topics.map((topic, index) => {
            const Icon = icons[index] ?? MapPin;
            return (
              <article key={topic.title}>
                <Icon size={21} aria-hidden="true" />
                <div>
                  <h3>{topic.title}</h3>
                  <p>{topic.text}</p>
                </div>
              </article>
            );
          })}
          <p className="environment-local-links">
            Lokale informatie:{" "}
            {localSources.map((source, index) => (
              <React.Fragment key={source.href}>
                {index > 0 && <span aria-hidden="true"> · </span>}
                <a href={source.href} target="_blank" rel="noopener noreferrer">
                  {source.label}
                </a>
              </React.Fragment>
            ))}
          </p>
        </div>
      </div>
      <div className="environment-transit">
        <div className="environment-transit-copy">
          <span className="eyebrow">
            <BusFront size={17} aria-hidden="true" /> Bereikbaar met bus en
            trein
          </span>
          <h3>{transit.heading}</h3>
          <p>{transit.text}</p>
          <p className="small-note">{transit.note}</p>
          <a
            className="text-link"
            href={transit.plannerHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            Plan je reis met {place === "babberich" ? "RRReis" : "Arriva"}{" "}
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
          <a
            className="environment-bus-link"
            href={transit.routeHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            {transitLinkLabel}
          </a>
        </div>
        <EnvironmentPhoto photo={transitPhoto} />
      </div>
    </section>
  );
}

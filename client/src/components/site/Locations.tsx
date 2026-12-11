import React from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Link } from "wouter";
import { firstContactNote, safeContactNote } from "../../content/contact";
import { woonlocaties } from "../../content/locations";
import { locationPresentation } from "../../content/location-gallery";
import { BabberichEnvironment } from "./BabberichEnvironment";
import { ArnhemEnvironment } from "./ArnhemEnvironment";
import { LocationGallery } from "./LocationGallery";
import { LindeGallery } from "./LindeGallery";
import { ResponsiveRail } from "./ResponsiveRail";
import "./LocationGallery.css";

export { extraLocationSearchText } from "../../content/location-gallery";

type Location = (typeof woonlocaties)[number];

function LocationGuidanceLinks() {
  return (
    <nav
      className="location-guidance-links"
      aria-label="Meer over wonen en begeleiding"
    >
      {locationPresentation.relatedLinks.map(link => (
        <Link className="text-link" href={link.href} key={link.href}>
          {link.label}
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      ))}
    </nav>
  );
}

export function LocationCards({
  swipeOnSmallScreens = false,
}: {
  swipeOnSmallScreens?: boolean;
} = {}) {
  return (
    <div
      className={`location-grid location-editorial-cards${
        swipeOnSmallScreens ? " location-grid--swipe" : ""
      }`}
    >
      {woonlocaties.map(location => (
        <article
          className={`location-card location-${location.id}`}
          key={location.id}
        >
          <div className="location-card-top">
            <span className="location-city">
              <MapPin size={15} aria-hidden="true" />
              {location.city}
            </span>
            <span className="location-card-type">Kleinschalig wonen</span>
          </div>
          <h3>{location.name}</h3>
          <p>{location.summary}</p>
          <Link className="location-card-link" href={location.href}>
            Wonen en begeleiding bij {location.name}
            <ArrowUpRight size={19} aria-hidden="true" />
          </Link>
        </article>
      ))}
    </div>
  );
}

export function HomeLocations() {
  return (
    <section className="home-locations" aria-labelledby="home-locations-title">
      <div className="container">
        <div className="location-section-heading">
          <div>
            <span className="eyebrow">Babberich & Arnhem</span>
            <h2 id="home-locations-title">Twee locaties. Een eigen plek.</h2>
          </div>
          <Link className="text-link" href="/locaties">
            Vergelijk onze woonlocaties
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <LocationCards />
      </div>
    </section>
  );
}

export function LocationsOverview() {
  const copy = locationPresentation.overview;
  return (
    <>
      <div className="locations-overview-intro">
        <h2>{copy.heading}</h2>
        <p>{copy.intro}</p>
      </div>
      <section
        className="location-overview-guidance"
        aria-labelledby="locations-guidance-title"
      >
        <h2 id="locations-guidance-title">{copy.supportHeading}</h2>
        <p>{copy.supportText}</p>
        <LocationGuidanceLinks />
      </section>
      <section aria-labelledby="locations-comparison-title">
        <h2
          id="locations-comparison-title"
          className="location-comparison-heading"
        >
          {copy.comparisonHeading}
        </h2>
        <LocationCards swipeOnSmallScreens />
      </section>
      <div className="location-visit-note">
        <MapPin size={23} aria-hidden="true" />
        <div>
          <h2>{copy.visitHeading}</h2>
          <p>{copy.visitText}</p>
          <p className="location-contact-explanation">{copy.meetingNote}</p>
        </div>
      </div>
      <p className="small-note">
        Het aantal kamers beschrijft de indeling, niet de actuele
        beschikbaarheid. {firstContactNote} {safeContactNote}
      </p>
    </>
  );
}

export function LocationDetail({ location }: { location: Location }) {
  const other = woonlocaties.find(item => item.id !== location.id)!;
  const { guidance, roomQuestions, enquiry } = locationPresentation;
  const guidanceId = `${location.id}-guidance-title`;
  const roomsId = `${location.id}-rooms-title`;
  const enquiryId = `${location.id}-enquiry-title`;

  return (
    <>
      {location.id === "de-linde" ? (
        <LindeGallery />
      ) : (
        <LocationGallery location={location} />
      )}
      <section className="location-guidance" aria-labelledby={guidanceId}>
        <div className="location-guidance-heading">
          <div>
            <span className="eyebrow">Wonen bij {location.name}</span>
            <h2 id={guidanceId}>{guidance.heading}</h2>
          </div>
          <p>{guidance.intro}</p>
        </div>
        <ResponsiveRail className="location-guidance-topics" label={`Begeleiding bij ${location.name}`}>
          {guidance.topics.map((topic, index) => (
            <article key={topic.title}>
              <span className="location-guidance-number" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3>{topic.title}</h3>
              <p>{topic.text}</p>
            </article>
          ))}
        </ResponsiveRail>
        <p className="location-night-note">{guidance.nightNote}</p>
        <LocationGuidanceLinks />
      </section>
      <div className={`location-detail-layout location-detail-${location.id}`}>
        <section className="location-details-copy" aria-labelledby={roomsId}>
          <span className="eyebrow">De bevestigde kamerindeling</span>
          <h2 id={roomsId}>Woonruimte in {location.name}</h2>
          <p>{location.description}</p>
          <dl className="location-room-features">
            {location.features.map(feature => (
              <div key={feature.title}>
                <dt>{feature.title}</dt>
                <dd>{feature.text}</dd>
              </div>
            ))}
          </dl>
          <div className="location-room-questions">
            <h3>{roomQuestions.heading}</h3>
            <p>
              {location.id === "de-linde"
                ? "Wat is voor jou belangrijk aan je privéruimte? Welke voorzieningen zijn er en hoe zit het met bezoek? Dat zijn goede vragen om met ons te bespreken. De foto’s hierboven geven een indruk van de woonlocatie, maar bepalen niet welke ruimte of afspraken voor jou gelden."
                : roomQuestions.text}
            </p>
          </div>
        </section>
        <aside className="location-enquiry" aria-labelledby={enquiryId}>
          <span className="eyebrow">Samen verkennen</span>
          <h2 id={enquiryId}>{enquiry.heading}</h2>
          <p>{enquiry.text}</p>
          <Link
            className="button button-dark"
            href={`/contact?locatie=${location.id}`}
          >
            Overleg over {location.name}
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link className="text-link" href="/aanmelden">
            Lees over eerste contact en aanmelden
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <p className="small-note">{enquiry.contactNote}</p>
          <p className="small-note">{firstContactNote}</p>
          <p className="small-note">{safeContactNote}</p>
        </aside>
      </div>
      {location.id === "de-linde" && <BabberichEnvironment />}
      {location.id === "de-eik" && <ArnhemEnvironment />}
      <div className="location-other">
        <div>
          <span className="eyebrow">Onze andere woonlocatie</span>
          <h2>
            {other.name} <span>in {other.city}</span>
          </h2>
          <p>{other.summary}</p>
        </div>
        <Link href={other.href} className="text-link">
          Bekijk {other.name}
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </>
  );
}

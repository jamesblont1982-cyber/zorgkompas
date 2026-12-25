import React from "react";
import { ArrowUpRight, Dumbbell, GraduationCap, ShoppingBag } from "lucide-react";
import { Link } from "wouter";
import { arnhemEnvironment } from "../../content/arnhem";
import { LocationEnvironment } from "./LocationEnvironment";

export function ArnhemEnvironment() {
  return (
    <>
      <LocationEnvironment
        place="arnhem"
        content={arnhemEnvironment}
        icons={[ShoppingBag, Dumbbell, GraduationCap]}
        areaPhoto={arnhemEnvironment.photos.city}
        transitPhoto={arnhemEnvironment.photos.station}
        transitLinkLabel="Bekijk het Arnhemse OV-netwerk"
      />
      <section className="regional-service-callout" aria-labelledby="arnhem-guidance-title">
        <div>
          <span className="eyebrow">{arnhemEnvironment.regionalGuidance.eyebrow}</span>
          <h2 id="arnhem-guidance-title">{arnhemEnvironment.regionalGuidance.heading}</h2>
          <p>{arnhemEnvironment.regionalGuidance.text}</p>
        </div>
        <Link className="text-link" href={arnhemEnvironment.regionalGuidance.href}>
          {arnhemEnvironment.regionalGuidance.linkLabel}
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </section>
    </>
  );
}

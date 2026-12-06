import React from "react";
import { Dumbbell, GraduationCap, ShoppingBag } from "lucide-react";
import { arnhemEnvironment } from "../../content/arnhem";
import { LocationEnvironment } from "./LocationEnvironment";

export function ArnhemEnvironment() {
  return (
    <LocationEnvironment
      place="arnhem"
      content={arnhemEnvironment}
      icons={[ShoppingBag, Dumbbell, GraduationCap]}
      areaPhoto={arnhemEnvironment.photos.city}
      transitPhoto={arnhemEnvironment.photos.station}
      transitLinkLabel="Bekijk het Arnhemse OV-netwerk"
    />
  );
}

import React from "react";
import { GraduationCap, ShoppingBag, Trees } from "lucide-react";
import { babberichEnvironment } from "../../content/babberich";
import { LocationEnvironment } from "./LocationEnvironment";

export function BabberichEnvironment() {
  return (
    <LocationEnvironment
      place="babberich"
      content={babberichEnvironment}
      icons={[ShoppingBag, Trees, GraduationCap]}
      areaPhoto={babberichEnvironment.photos.village}
      transitPhoto={babberichEnvironment.photos.station}
      transitLinkLabel="Meer over buurtbus 566"
    />
  );
}

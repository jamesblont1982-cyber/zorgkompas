import React from "react";
import type { Woonlocatie } from "../../content/locations";
import {
  locationGalleries,
  locationGalleryExplanation,
  locationGalleryNote,
} from "../../content/location-gallery";
import "./LocationGallery.css";

export function LocationGallery({ location }: { location: Woonlocatie }) {
  const gallery = locationGalleries[location.id];
  const titleId = `${location.id}-gallery-title`;
  const noteId = `${location.id}-gallery-note`;

  return (
    <section
      className={`location-gallery location-gallery-${gallery.layout}`}
      aria-labelledby={titleId}
      aria-describedby={noteId}
    >
      <div className="location-gallery-heading">
        <div>
          <span className="eyebrow">Tijdelijke voorbeeldfotografie</span>
          <h2 id={titleId}>Fotopresentatie bij {location.name}</h2>
        </div>
        <p className="location-gallery-notice" id={noteId}>
          {locationGalleryNote}
        </p>
      </div>
      <p className="location-gallery-explanation">
        {locationGalleryExplanation}
      </p>
      <div className="location-gallery-grid">
        {gallery.images.map((image, index) => (
          <figure
            className={`location-gallery-photo location-gallery-photo-${index + 1}`}
            key={image.id}
          >
            <div className="location-gallery-image">
              <img
                src={image.src}
                width={image.width}
                height={image.height}
                alt={image.alt}
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption>
              <span className="location-gallery-caption">{image.caption}</span>
              <span className="location-gallery-credit">
                Foto:{" "}
                <a
                  href={image.sourceHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {image.author}
                </a>
                {" · "}
                <a
                  href={image.licenseHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {image.license}
                </a>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

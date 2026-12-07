import React, { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Woonlocatie } from "../../content/locations";
import {
  locationGalleries,
  locationGalleryExplanation,
  locationGalleryNote,
} from "../../content/location-gallery";
import "./LocationGallery.css";

function GalleryPhoto({
  image,
  index,
  total,
  showPosition = false,
}: {
  image: (typeof locationGalleries)[Woonlocatie["id"]]["images"][number];
  index: number;
  total: number;
  showPosition?: boolean;
}) {
  return (
    <figure className="location-gallery-photo">
      <div className="location-gallery-image">
        <img
          src={image.src}
          width={image.width}
          height={image.height}
          alt={image.alt}
          loading={showPosition && index === 0 ? "eager" : "lazy"}
          decoding="async"
        />
      </div>
      <figcaption>
        <span className="location-gallery-caption">
          {image.caption}
          {showPosition && ` (${index + 1} van ${total})`}
        </span>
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
  );
}

function LocationCarousel({
  images,
  title,
}: {
  images: (typeof locationGalleries)[Woonlocatie["id"]]["images"];
  title: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const goTo = (nextIndex: number) => {
    setActiveIndex((nextIndex + images.length) % images.length);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const touchEndX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const distance = touchStartX.current - touchEndX;
    touchStartX.current = null;
    if (Math.abs(distance) < 45) return;
    goTo(activeIndex + (distance > 0 ? 1 : -1));
  };

  return (
    <div className="location-carousel">
      <div
        className="location-carousel-viewport"
        aria-live="polite"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="location-carousel-track"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {images.map((image, index) => (
            <div
              className="location-carousel-slide"
              key={image.id}
              aria-hidden={index !== activeIndex}
            >
              <GalleryPhoto
                image={image}
                index={index}
                total={images.length}
                showPosition
              />
            </div>
          ))}
        </div>
        <button
          className="location-carousel-control location-carousel-control-prev"
          type="button"
          onClick={() => goTo(activeIndex - 1)}
          aria-label={`Vorige foto van ${title}`}
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <button
          className="location-carousel-control location-carousel-control-next"
          type="button"
          onClick={() => goTo(activeIndex + 1)}
          aria-label={`Volgende foto van ${title}`}
        >
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </div>
      <div
        className="location-carousel-dots"
        role="tablist"
        aria-label={`Foto’s van ${title}`}
      >
        {images.map((image, index) => (
          <button
            key={image.id}
            className={`location-carousel-dot${index === activeIndex ? " is-active" : ""}`}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={`Foto ${index + 1} van ${images.length}`}
            onClick={() => goTo(index)}
          />
        ))}
      </div>
    </div>
  );
}

export function LocationGallery({ location }: { location: Woonlocatie }) {
  const gallery = locationGalleries[location.id];
  const titleId = `${location.id}-gallery-title`;
  const noteId = `${location.id}-gallery-note`;
  const isCarousel = location.id === "de-linde" || location.id === "de-eik";

  return (
    <section
      className={`location-gallery location-gallery-${gallery.layout}${isCarousel ? " location-gallery-top" : ""}`}
      aria-labelledby={titleId}
      aria-describedby={locationGalleryNote ? noteId : undefined}
    >
      <div className="location-gallery-heading">
        <div>
          <span className="eyebrow">Tijdelijke voorbeeldfotografie</span>
          <h2 id={titleId}>Fotopresentatie bij {location.name}</h2>
        </div>
        {locationGalleryNote && (
          <p className="location-gallery-notice" id={noteId}>
            {locationGalleryNote}
          </p>
        )}
      </div>
      {locationGalleryExplanation && (
        <p className="location-gallery-explanation">
          {locationGalleryExplanation}
        </p>
      )}
      {isCarousel ? (
        <LocationCarousel images={gallery.images} title={location.name} />
      ) : (
        <div className="location-gallery-grid">
          {gallery.images.map((image, index) => (
            <GalleryPhoto
              key={image.id}
              image={image}
              index={index}
              total={gallery.images.length}
            />
          ))}
        </div>
      )}
    </section>
  );
}

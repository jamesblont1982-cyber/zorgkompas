import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play, X } from "lucide-react";
import { locationGalleries } from "../../content/location-gallery";
import "./LindeGallery.css";

const gallery = locationGalleries["de-linde"];

export function LindeGallery() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [fullscreenIndex, setFullscreenIndex] = useState<number | null>(null);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [isInteractionPaused, setIsInteractionPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const isPaused = isManuallyPaused || isInteractionPaused;

  const goTo = (index: number) => {
    setActiveIndex((index + gallery.images.length) % gallery.images.length);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const distance = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(distance) >= 45) goTo(activeIndex + (distance > 0 ? 1 : -1));
  };

  useEffect(() => {
    if (fullscreenIndex !== null || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex(index => (index + 1) % gallery.images.length);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [fullscreenIndex, isPaused]);

  useEffect(() => {
    if (fullscreenIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFullscreenIndex(null);
      if (event.key === "ArrowLeft") {
        setFullscreenIndex(index => index === null ? null : (index - 1 + gallery.images.length) % gallery.images.length);
      }
      if (event.key === "ArrowRight") {
        setFullscreenIndex(index => index === null ? null : (index + 1) % gallery.images.length);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [fullscreenIndex]);

  const activeImage = gallery.images[activeIndex];

  return (
    <section className="linde-gallery" aria-labelledby="de-linde-gallery-title">
      <div className="linde-gallery-heading">
        <div>
          <span className="eyebrow">De Linde · Babberich</span>
          <h2 id="de-linde-gallery-title">Ontdek De Linde in Babberich</h2>
        </div>
      </div>
      <p className="linde-gallery-intro">
        Neem een kijkje in onze woonlocatie De Linde. Een huiselijke woonomgeving waar jongeren begeleiding, structuur en persoonlijke aandacht krijgen en kunnen werken aan hun ontwikkeling.
      </p>
      <div
        className="linde-gallery-carousel"
        aria-live={isPaused ? "polite" : "off"}
        aria-label="Fotocarrousel van De Linde"
        onFocusCapture={() => setIsInteractionPaused(true)}
        onBlurCapture={event => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setIsInteractionPaused(false);
          }
        }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="linde-gallery-slide">
          <button
            className="linde-gallery-image-button"
            type="button"
            onClick={() => setFullscreenIndex(activeIndex)}
            aria-label={`Open foto op volledig scherm: ${activeImage.caption}`}
          >
            <span
              className="linde-gallery-image-backdrop"
              style={{ backgroundImage: `url(${activeImage.src})` }}
              aria-hidden="true"
            />
            <img
              src={activeImage.src}
              srcSet={activeImage.mobileSrc
                ? `${activeImage.mobileSrc} ${activeImage.mobileWidth ?? 768}w, ${activeImage.src} ${activeImage.width}w`
                : undefined}
              sizes="(max-width: 680px) calc(100vw - 32px), 100vw"
              width={activeImage.width}
              height={activeImage.height}
              alt={activeImage.alt}
              loading={activeIndex === 0 ? "eager" : "lazy"}
              fetchPriority={activeIndex === 0 ? "high" : "auto"}
              decoding="async"
            />
            <span className="linde-gallery-fullscreen-hint" aria-hidden="true">
              <Maximize2 size={18} />
            </span>
          </button>
          <div className="linde-gallery-caption">
            <span>{activeImage.caption} ({activeIndex + 1} van {gallery.images.length})</span>
            <small>Foto: {activeImage.author}</small>
          </div>
        </div>
        <button
          className="linde-gallery-control linde-gallery-control-prev"
          type="button"
          onClick={() => goTo(activeIndex - 1)}
          aria-label="Vorige foto van De Linde"
        >
          <ChevronLeft size={23} aria-hidden="true" />
        </button>
        <button
          className="linde-gallery-control linde-gallery-control-next"
          type="button"
          onClick={() => goTo(activeIndex + 1)}
          aria-label="Volgende foto van De Linde"
        >
          <ChevronRight size={23} aria-hidden="true" />
        </button>
        <button
          className="linde-gallery-control linde-gallery-control-toggle"
          type="button"
          aria-pressed={isManuallyPaused}
          aria-label={isManuallyPaused ? "Foto’s automatisch afspelen" : "Fotocarrousel pauzeren"}
          onClick={() => {
            setIsManuallyPaused(paused => !paused);
            setIsInteractionPaused(false);
          }}
        >
          {isManuallyPaused ? <Play size={19} aria-hidden="true" /> : <Pause size={19} aria-hidden="true" />}
        </button>
      </div>
      <div className="linde-gallery-dots" role="tablist" aria-label="Foto’s van De Linde">
        {gallery.images.map((image, index) => (
          <button
            key={image.id}
            className={`linde-gallery-dot${index === activeIndex ? " is-active" : ""}`}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={`Foto ${index + 1} van ${gallery.images.length}: ${image.caption}`}
            onClick={() => goTo(index)}
          />
        ))}
      </div>
      {fullscreenIndex !== null && (
        <div
          className="linde-gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby="linde-gallery-lightbox-title"
          onClick={event => {
            if (event.target === event.currentTarget) setFullscreenIndex(null);
          }}
        >
          <button
            className="linde-gallery-lightbox-close"
            type="button"
            onClick={() => setFullscreenIndex(null)}
            aria-label="Sluit fullscreen-weergave"
          >
            <X size={25} aria-hidden="true" />
          </button>
          <img
            src={gallery.images[fullscreenIndex].src}
            width={gallery.images[fullscreenIndex].width}
            height={gallery.images[fullscreenIndex].height}
            alt={gallery.images[fullscreenIndex].alt}
          />
          <p id="linde-gallery-lightbox-title">
            {gallery.images[fullscreenIndex].caption} · {fullscreenIndex + 1} van {gallery.images.length}
          </p>
        </div>
      )}
    </section>
  );
}

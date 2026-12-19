import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play, X } from "lucide-react";
import { locationGalleries } from "../../content/location-gallery";
import type { Woonlocatie } from "../../content/locations";
import "./LindeGallery.css";

export function LindeGallery({ location }: { location: Woonlocatie }) {
  const gallery = locationGalleries[location.id];
  const [activeIndex, setActiveIndex] = useState(0);
  const [fullscreenIndex, setFullscreenIndex] = useState<number | null>(null);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [isInteractionPaused, setIsInteractionPaused] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const isHoveringRef = useRef(false);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const lightboxRef = useRef<HTMLDivElement | null>(null);
  const bodyOverflowRef = useRef("");
  const wasFullscreenRef = useRef(false);
  const autoplayAllowed = !isReducedMotion;
  const isPaused = isManuallyPaused || isInteractionPaused || !autoplayAllowed;
  const images = gallery?.images ?? [];
  const imageCount = images.length;

  const goTo = (index: number) => {
    if (imageCount === 0) return;
    setActiveIndex((index + imageCount) % imageCount);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchCancel = () => {
    touchStartX.current = null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const distance = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(distance) >= 45) {
      setIsInteractionPaused(true);
      goTo(activeIndex + (distance > 0 ? 1 : -1));
    }
  };

  useEffect(() => {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateQueries = () => setIsReducedMotion(reducedQuery.matches);
    updateQueries();
    reducedQuery.addEventListener("change", updateQueries);
    return () => {
      reducedQuery.removeEventListener("change", updateQueries);
    };
  }, []);

  useEffect(() => {
    if (!autoplayAllowed || fullscreenIndex !== null || isPaused || imageCount === 0) return;
    const timer = window.setInterval(() => {
      setActiveIndex(index => (index + 1) % imageCount);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [autoplayAllowed, fullscreenIndex, imageCount, isPaused]);

  useEffect(() => {
    if (fullscreenIndex === null) return;
    closeRef.current?.focus();
    bodyOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setFullscreenIndex(null);
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setFullscreenIndex(index => index === null || imageCount === 0 ? null : (index - 1 + imageCount) % imageCount);
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setFullscreenIndex(index => index === null || imageCount === 0 ? null : (index + 1) % imageCount);
        return;
      }
      if (event.key !== "Tab" || !lightboxRef.current) return;
      const focusable = Array.from(lightboxRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      ));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = bodyOverflowRef.current;
    };
  }, [fullscreenIndex]);

  useEffect(() => {
    if (fullscreenIndex !== null) {
      wasFullscreenRef.current = true;
    } else if (wasFullscreenRef.current) {
      wasFullscreenRef.current = false;
      openerRef.current?.focus();
    }
  }, [fullscreenIndex]);

  const closeFullscreen = () => setFullscreenIndex(null);
  if (!gallery || imageCount === 0) {
    return (
      <section className="linde-gallery" aria-labelledby={`${location.id}-gallery-title`}>
        <h2 id={`${location.id}-gallery-title`}>Fotopresentatie bij {location.name}</h2>
        <p>Er zijn momenteel geen foto’s beschikbaar.</p>
      </section>
    );
  }
  const activeImage = images[activeIndex % imageCount];

  return (
    <section className="linde-gallery" aria-labelledby="de-linde-gallery-title">
      <div className="linde-gallery-heading">
        <div>
          <span className="eyebrow">{location.name} · {location.city}</span>
          <h2 id={`${location.id}-gallery-title`}>Ontdek {location.name} in {location.city}</h2>
        </div>
      </div>
      <p className="linde-gallery-intro">
        Neem een kijkje in onze woonlocatie {location.name}. Een huiselijke woonomgeving waar jongeren begeleiding, structuur en persoonlijke aandacht krijgen en kunnen werken aan hun ontwikkeling.
      </p>
      <div
        className="linde-gallery-carousel"
        aria-live={isPaused ? "polite" : "off"}
        aria-label={`Fotocarrousel van ${location.name}`}
        onFocusCapture={event => {
          if (!(event.target as HTMLElement).closest(".linde-gallery-control-toggle")) setIsInteractionPaused(true);
        }}
        onMouseEnter={() => {
          if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !isHoveringRef.current) {
            // WebKit may emit another enter event when the play/pause SVG changes.
            // Only entering the carousel boundary should create a hover pause.
            isHoveringRef.current = true;
            setIsInteractionPaused(true);
          }
        }}
        onMouseLeave={event => {
          if (event.currentTarget.matches(":hover")) return;
          isHoveringRef.current = false;
          if (!event.currentTarget.contains(document.activeElement)) setIsInteractionPaused(false);
        }}
        onBlurCapture={event => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null) && !isHoveringRef.current) setIsInteractionPaused(false);
        }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchCancel}
      >
        <div className="linde-gallery-slide">
          <button
            ref={openerRef}
            className="linde-gallery-image-button"
            type="button"
            onClick={() => setFullscreenIndex(activeIndex)}
            aria-label={`Open foto op volledig scherm: ${activeImage.caption}`}
          >
            <span className="linde-gallery-image-backdrop" style={{ backgroundImage: `url(${activeImage.src})` }} aria-hidden="true" />
            <img
              src={activeImage.src}
              srcSet={activeImage.mobileSrc ? `${activeImage.mobileSrc} ${activeImage.mobileWidth ?? 768}w, ${activeImage.src} ${activeImage.width}w` : undefined}
              sizes="(max-width: 680px) calc(100vw - 32px), 100vw"
              width={activeImage.width}
              height={activeImage.height}
              alt={activeImage.alt}
              loading={activeIndex === 0 ? "eager" : "lazy"}
              fetchPriority={activeIndex === 0 ? "high" : "auto"}
              decoding="async"
            />
            <span className="linde-gallery-fullscreen-hint" aria-hidden="true"><Maximize2 size={18} /></span>
          </button>
          <div className="linde-gallery-caption">
            <span>{activeImage.caption} ({activeIndex + 1} van {imageCount})</span>
            <small>Foto: {activeImage.author}</small>
          </div>
        </div>
        <div className="linde-gallery-controls" role="group" aria-label="Fotocarrousel bedienen">
          <button className="linde-gallery-control linde-gallery-control-prev" type="button" onClick={() => goTo(activeIndex - 1)} aria-label={`Vorige foto van ${location.name}`}><ChevronLeft size={23} aria-hidden="true" /></button>
          <button
            className="linde-gallery-control linde-gallery-control-toggle"
            type="button"
            aria-pressed={!isPaused}
            disabled={isReducedMotion}
            aria-label={isReducedMotion ? "Automatisch afspelen uit: minder beweging ingesteld" : isPaused ? `Foto’s van ${location.name} automatisch afspelen` : "Fotocarrousel pauzeren"}
            onClick={() => {
              setIsManuallyPaused(!isPaused);
              setIsInteractionPaused(false);
            }}
          >
            {isPaused ? <Play size={19} aria-hidden="true" /> : <Pause size={19} aria-hidden="true" />}
          </button>
          <button className="linde-gallery-control linde-gallery-control-next" type="button" onClick={() => goTo(activeIndex + 1)} aria-label={`Volgende foto van ${location.name}`}><ChevronRight size={23} aria-hidden="true" /></button>
        </div>
      </div>
      <div className="linde-gallery-dots" aria-label={`Foto’s van ${location.name}`}>
        {images.map((image, index) => (
          <button key={image.id} className={`linde-gallery-dot${index === activeIndex ? " is-active" : ""}`} type="button" aria-current={index === activeIndex ? "true" : undefined} aria-label={`Foto ${index + 1} van ${gallery.images.length} van ${location.name}: ${image.caption}`} onClick={() => goTo(index)} />
        ))}
      </div>
      {fullscreenIndex !== null && (
        <div
          ref={lightboxRef}
          className="linde-gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby="linde-gallery-lightbox-title"
          onClick={event => { if (event.target === event.currentTarget) closeFullscreen(); }}
        >
          <button ref={closeRef} className="linde-gallery-lightbox-close" type="button" onClick={closeFullscreen} aria-label="Sluit fullscreen-weergave"><X size={25} aria-hidden="true" /></button>
          <img src={images[fullscreenIndex].src} width={images[fullscreenIndex].width} height={images[fullscreenIndex].height} alt={images[fullscreenIndex].alt} />
          <p id="linde-gallery-lightbox-title">{images[fullscreenIndex].caption} · {fullscreenIndex + 1} van {imageCount}</p>
        </div>
      )}
    </section>
  );
}

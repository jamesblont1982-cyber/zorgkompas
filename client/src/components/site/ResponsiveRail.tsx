import React, { useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "./ResponsiveRail.css";

/** Native scrolling on phones, the existing grid on larger screens. No autoplay. */
export function ResponsiveRail({
  children, className, label, as: Track = "div",
}: {
  children: React.ReactNode;
  className: string;
  label: string;
  as?: "div" | "ol" | "nav";
}) {
  const ref = useRef<HTMLElement | null>(null);
  const hintId = useId();
  const [position, setPosition] = useState({ first: 1, last: 1, total: 0, overflow: false, atStart: true, atEnd: true });

  useEffect(() => {
    const track = ref.current;
    if (!track) return;
    const update = () => {
      const items = Array.from(track.children) as HTMLElement[];
      const bounds = track.getBoundingClientRect();
      const visible = items.map((item, index) => ({ index, bounds: item.getBoundingClientRect() }))
        .filter(item => item.bounds.right > bounds.left + 8 && item.bounds.left < bounds.right - 8);
      setPosition({
        first: (visible[0]?.index ?? 0) + 1,
        last: (visible.at(-1)?.index ?? 0) + 1,
        total: items.length,
        overflow: track.scrollWidth > track.clientWidth + 2,
        atStart: track.scrollLeft <= 2,
        atEnd: track.scrollLeft >= track.scrollWidth - track.clientWidth - 2,
      });
    };
    const resize = new ResizeObserver(update);
    resize.observe(track);
    track.addEventListener("scroll", update, { passive: true });
    update();
    return () => { resize.disconnect(); track.removeEventListener("scroll", update); };
  }, [children]);

  const scroll = (left: number) => ref.current?.scrollTo({
    left,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
  });
  const move = (direction: -1 | 1) => {
    const track = ref.current;
    const first = track?.firstElementChild as HTMLElement | null;
    if (!track || !first) return;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    scroll(track.scrollLeft + direction * (first.getBoundingClientRect().width + gap));
  };

  return (
    <div className="responsive-collection" role="group" aria-label={label} data-responsive-rail>
      <div className="responsive-rail-controls" hidden={!position.overflow}>
        <span id={hintId}>Veeg of gebruik de pijlen</span>
        <span className="responsive-rail-position" aria-live="polite" aria-atomic="true">
          {position.first}{position.last !== position.first ? `–${position.last}` : ""} / {position.total}
        </span>
        <button type="button" disabled={position.atStart} onClick={() => move(-1)} aria-label={`Vorige kaart: ${label}`}><ChevronLeft size={20} aria-hidden="true" /></button>
        <button type="button" disabled={position.atEnd} onClick={() => move(1)} aria-label={`Volgende kaart: ${label}`}><ChevronRight size={20} aria-hidden="true" /></button>
      </div>
      <Track
        ref={(node: HTMLElement | null) => { ref.current = node; }}
        className={`${className} responsive-track`}
        tabIndex={position.overflow ? 0 : undefined}
        aria-label={label}
        aria-describedby={position.overflow ? hintId : undefined}
        onKeyDown={event => {
          if (event.target !== event.currentTarget || !position.overflow) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); move(event.key === "ArrowLeft" ? -1 : 1); }
          if (event.key === "Home" || event.key === "End") { event.preventDefault(); scroll(event.key === "Home" ? 0 : event.currentTarget.scrollWidth); }
        }}
      >{children}</Track>
    </div>
  );
}

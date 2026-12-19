import React, { useRef, useState } from "react";
import { Play } from "lucide-react";
import "./LocationGallery.css";

const videoSource =
  "/manus-storage/public/de-linde-promotional-video_a10b59a2.mp4";
const videoPoster = "/images/locations/de-linde/01-buitenaanzicht.webp";

export function LindeVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasStarted, setHasStarted] = useState(false);

  const startVideo = async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      await video.play();
      setHasStarted(true);
    } catch {
      // Native controls remain available if playback is blocked by the browser.
    }
  };

  return (
    <section className="linde-video" aria-labelledby="linde-video-title">
      <div className="linde-video-heading">
        <div>
          <span className="eyebrow">De Linde · Babberich</span>
          <h2 id="linde-video-title">Een plek om thuis te komen.</h2>
        </div>
      </div>
      <p className="linde-video-intro">
        Ontdek De Linde in Babberich. Een woonomgeving waar jongeren
        persoonlijke begeleiding krijgen en stap voor stap werken aan
        zelfstandigheid, ontwikkeling en hun eigen toekomst.
      </p>
      <div className={`linde-video-frame${hasStarted ? " is-playing" : ""}`}>
        <video
          ref={videoRef}
          className="linde-video-player"
          controls
          playsInline
          preload="metadata"
          poster={videoPoster}
          width={1920}
          height={1080}
          aria-label="Cinematografische video van woonlocatie De Linde in Babberich"
          onPlay={() => setHasStarted(true)}
          onEnded={() => setHasStarted(false)}
        >
          <source src={videoSource} type="video/mp4" />
          Je browser ondersteunt geen HTML5-video. Bekijk de video van De Linde
          in Babberich via de afspeelbediening.
        </video>
        {!hasStarted && (
          <button
            className="linde-video-play"
            type="button"
            onClick={startVideo}
            aria-label="Speel de video van De Linde af"
          >
            <Play size={27} fill="currentColor" aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}

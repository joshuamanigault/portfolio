"use client";

import { useEffect, useRef } from "react";

interface ViewportVideoProps {
  src: string;
  label: string;
  poster?: string;
  /** Keep the video still for people who prefer reduced motion. */
  pauseForReducedMotion?: boolean;
}

export function ViewportVideo({
  src,
  label,
  poster,
  pauseForReducedMotion = false,
}: ViewportVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const updatePlayback = () => {
      const still = pauseForReducedMotion && reducedMotion.matches;
      if (inView && !document.hidden && !still) {
        // Autoplay policies can reject play(); keep that rejection handled.
        void video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.5;
        updatePlayback();
      },
      { threshold: 0.5 }
    );

    observer.observe(video);
    document.addEventListener("visibilitychange", updatePlayback);
    reducedMotion.addEventListener("change", updatePlayback);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updatePlayback);
      reducedMotion.removeEventListener("change", updatePlayback);
      video.pause();
    };
  }, [src, pauseForReducedMotion]);

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={label}
    />
  );
}

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { ProjectDemo } from "@/data/types";
import { cn } from "@/lib/utils";
import styles from "./project-page.module.css";

type FullscreenVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

interface ProjectFootageProps {
  demo: ProjectDemo;
  label: string;
}

/**
 * The demo video. It starts on its poster frame, plays while at least half of it is
 * visible, and stays paused once someone pauses it or if they prefer reduced motion.
 */
export function ProjectFootage({ demo, label }: ProjectFootageProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const startedRef = useRef(false);
  const heldRef = useRef(false);
  const [playing, setPlaying] = useState(false);

  const play = () => {
    const video = videoRef.current;
    if (!video) return;
    if (!startedRef.current) {
      startedRef.current = true;
      video.currentTime = demo.start;
    }
    // Autoplay policies can reject play(); keep that rejection handled.
    void video.play().catch(() => {});
  };
  const playRef = useRef(play);

  useEffect(() => {
    playRef.current = play;
  });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const update = () => {
      if (inView && !heldRef.current && !document.hidden) playRef.current();
      else video.pause();
    };
    const onMotionChange = () => {
      heldRef.current = reducedMotion.matches;
      update();
    };
    onMotionChange();

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.5;
        update();
      },
      { threshold: [0, 0.5] }
    );
    observer.observe(video);
    document.addEventListener("visibilitychange", update);
    reducedMotion.addEventListener("change", onMotionChange);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      reducedMotion.removeEventListener("change", onMotionChange);
      video.pause();
    };
  }, []);

  const togglePlayback = () => {
    heldRef.current = playing;
    if (playing) videoRef.current?.pause();
    else play();
  };

  const openFullScreen = () => {
    const video = videoRef.current as FullscreenVideo | null;
    if (!video) return;
    if (video.requestFullscreen) void video.requestFullscreen().catch(() => {});
    else video.webkitEnterFullscreen?.(); // iPhone
  };

  return (
    <figure className={styles.footage}>
      <div
        className={cn(styles.frame, demo.cropOnPhones && styles.cropped)}
        style={{ "--ratio": demo.aspectRatio } as CSSProperties}
        data-morph="footage"
      >
        <video
          ref={videoRef}
          src={demo.src}
          poster={demo.poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={label}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      </div>
      <figcaption>
        <span>{demo.caption}</span>
        <button type="button" onClick={togglePlayback}>
          {playing ? "pause" : "play"}
        </button>
        <button type="button" onClick={openFullScreen}>
          full screen
        </button>
      </figcaption>
    </figure>
  );
}

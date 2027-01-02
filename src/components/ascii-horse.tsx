"use client";

import { useEffect, useRef } from "react";
import { horseFrames } from "./ascii-horse-frames";
import styles from "./ascii-horse.module.css";

const FRAME_MS = 1000 / 15;

/** Gallops on a constant loop. Stands still for people who prefer reduced motion. */
export function AsciiHorse() {
  const frameRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const interval = setInterval(() => {
      if (!frameRef.current) return;
      frame = reducedMotion.matches ? 0 : (frame + 1) % horseFrames.length;
      frameRef.current.textContent = horseFrames[frame];
    }, FRAME_MS);
    return () => clearInterval(interval);
  }, []);

  return (
    <div role="img" aria-label="ASCII horse">
      <pre ref={frameRef} className={styles.frame} aria-hidden="true">
        {horseFrames[0]}
      </pre>
    </div>
  );
}

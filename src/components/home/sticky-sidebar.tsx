"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./home.module.css";

const TOP_GAP = 48;
const BOTTOM_GAP = 24;

/**
 * Sticks 48px from the top. When it is taller than the window, it scrolls with the
 * page until its end is 24px from the bottom.
 */
export function StickySidebar({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const side = ref.current;
    if (!side) return;

    const place = () => {
      const top = Math.min(TOP_GAP, window.innerHeight - side.offsetHeight - BOTTOM_GAP);
      side.style.setProperty("--top", `${top}px`);
    };
    const observer = new ResizeObserver(place);
    observer.observe(side);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);

  return (
    <aside ref={ref} className={styles.side} aria-label="About Joshua">
      {children}
    </aside>
  );
}

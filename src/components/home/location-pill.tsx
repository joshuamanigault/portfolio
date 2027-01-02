"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import styles from "./location-pill.module.css";

const TEMPE = "America/Phoenix";
const TEMPE_UTC_OFFSET = -7 * 60; // Arizona has no daylight saving time.
const MINUTE = 60_000;
const DAY = 24 * 60;
const HOVER_DELAY = 120;
const OPEN_HEIGHT = 190;

function subscribeToClock(onChange: () => void) {
  const interval = setInterval(onChange, 1_000);
  return () => clearInterval(interval);
}

/** Minutes since the epoch, or null until the page is running in a browser. */
function useCurrentMinute() {
  return useSyncExternalStore(
    subscribeToClock,
    () => Math.floor(Date.now() / MINUTE),
    () => null
  );
}

function formatTime(minute: number, timeZone?: string) {
  return new Date(minute * MINUTE)
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone })
    .toLowerCase();
}

/** How far through the day a clock is, for placing it on the day bar. */
function dayPosition(minute: number, utcOffset: number) {
  return `${((((minute + utcOffset) % DAY) + DAY) % DAY) / (DAY / 100)}%`;
}

function describeGap(minute: number, visitorOffset: number) {
  const hours = Math.round(((visitorOffset - TEMPE_UTC_OFFSET) / 60) * 2) / 2;
  if (hours === 0) return "You’re on the same clock as me.";
  const size = Math.abs(hours);
  return `It’s ${formatTime(minute)} for you, ${size} ${size === 1 ? "hour" : "hours"} ${
    hours > 0 ? "ahead of" : "behind"
  } me.`;
}

const canHover = () => window.matchMedia("(hover: hover)").matches;

/** Tempe's time, opening to compare it with the visitor's own clock. */
export function LocationPill() {
  const minute = useCurrentMinute();
  const visitorOffset =
    minute === null ? 0 : -new Date(minute * MINUTE).getTimezoneOffset();
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const placeRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const detailsId = useId();

  // The closed pill is clipped to the width of its button.
  useEffect(() => {
    const button = buttonRef.current;
    if (!button) return;
    const observer = new ResizeObserver(() =>
      placeRef.current?.style.setProperty("--w", `${button.offsetWidth}px`)
    );
    observer.observe(button);
    return () => {
      observer.disconnect();
      clearTimeout(hoverTimer.current);
    };
  }, []);

  const show = () => {
    clearTimeout(hoverTimer.current);
    if (!open && placeRef.current) {
      const { top } = placeRef.current.getBoundingClientRect();
      setUp(
        top + OPEN_HEIGHT > window.innerHeight && window.scrollY < window.innerHeight
      );
    }
    setOpen(true);
  };
  const hide = () => {
    clearTimeout(hoverTimer.current);
    setOpen(false);
  };

  return (
    <div ref={placeRef} className={styles.place} data-open={open} data-up={up}>
      <div className={styles.box}>
        <button
          ref={buttonRef}
          type="button"
          className={styles.button}
          aria-expanded={open}
          aria-controls={detailsId}
          onMouseEnter={() => {
            if (canHover()) hoverTimer.current = setTimeout(show, HOVER_DELAY);
          }}
          onMouseLeave={() => {
            if (canHover()) hide();
          }}
          onClick={() => (open && !canHover() ? hide() : show())}
          onFocus={(event) => {
            if (event.currentTarget.matches(":focus-visible")) show();
          }}
          onBlur={hide}
          onKeyDown={(event) => {
            if (event.key === "Escape") hide();
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M8 1a5 5 0 0 0-5 5c0 3.6 5 9 5 9s5-5.4 5-9a5 5 0 0 0-5-5Zm0 7a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z" />
          </svg>
          Tempe, Arizona{" "}
          {minute === null ? null : <time>{formatTime(minute, TEMPE)}</time>}
        </button>
        <div id={detailsId} className={styles.more}>
          {minute !== null && (
            <>
              <div className={styles.day} aria-hidden="true">
                <div
                  className={cn(styles.marker, styles.me)}
                  style={{ left: dayPosition(minute, TEMPE_UTC_OFFSET) }}
                >
                  <span>me</span>
                </div>
                <div
                  className={cn(styles.marker, styles.you)}
                  style={{ left: dayPosition(minute, visitorOffset) }}
                >
                  <span>you</span>
                </div>
              </div>
              <p className={styles.gap}>{describeGap(minute, visitorOffset)}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

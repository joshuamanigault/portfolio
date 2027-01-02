"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { SpotifyStatus as Status } from "@/lib/spotify";
import styles from "./spotify-status.module.css";

const POLL_INTERVAL = 30_000;

/** Polls the status while the page is visible. Null until the first answer. */
function useSpotifyStatus() {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let failures = 0;

    const apply = (next: Status) => {
      if (controller.signal.aborted) return;
      failures = next.status === "unavailable" ? failures + 1 : 0;
      // One failed check is often a blip, so keep what was showing until the next one.
      setStatus((previous) => (failures === 1 && previous ? previous : next));
    };

    const update = async () => {
      if (document.hidden) return;
      try {
        const response = await fetch("/api/spotify", { signal: controller.signal });
        if (!response.ok) throw new Error("Spotify status request failed");
        apply(await response.json());
      } catch {
        apply({ status: "unavailable" });
      }
    };

    update();
    const interval = setInterval(update, POLL_INTERVAL);
    document.addEventListener("visibilitychange", update);
    return () => {
      controller.abort();
      clearInterval(interval);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return status;
}

function describe(status: Status | null) {
  switch (status?.status) {
    case "playing":
      return {
        label: "Now playing",
        title: status.track.title,
        detail: status.track.artist,
      };
    case "idle":
      return { label: "Spotify", title: "Nothing playing", detail: "right now" };
    case "unavailable":
      return { label: "Spotify", title: "Unavailable", detail: "right now" };
    default:
      // A blank title holds its line, so the text below stays put when the answer arrives.
      return { label: "Spotify", title: "\u00a0", detail: "Checking…" };
  }
}

/**
 * The song playing now, with its cover, or a plain card when nothing is. Spotify asks for
 * covers to be shown whole and still, beside its logo, with a link back to the song.
 */
export function SpotifyStatus() {
  const status = useSpotifyStatus();
  const playing = status?.status === "playing";
  const url = playing ? status.track.url : null;
  const artwork = playing ? status.track.artwork : null;
  const { label, title, detail } = describe(status);

  const content = (
    <>
      <span className={styles.label}>
        <svg
          className={styles.icon}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
        </svg>
        {label}
        {playing && (
          <>
            <span className="sr-only"> on Spotify</span>
            <span className={styles.bars} aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </span>
          </>
        )}
      </span>
      <span className={styles.title} title={playing ? title : undefined}>
        {title}
      </span>
      <span className={styles.detail} title={playing ? detail : undefined}>
        {detail}
      </span>
      {artwork && (
        // Served by Spotify as is, so every new song doesn't go through the image optimizer.
        <Image
          key={artwork}
          className={styles.cover}
          src={artwork}
          alt=""
          width={100}
          height={100}
          unoptimized
        />
      )}
    </>
  );

  return url ? (
    <a className={styles.card} href={url} target="_blank" rel="noreferrer">
      {content}
    </a>
  ) : (
    <div className={styles.card}>{content}</div>
  );
}

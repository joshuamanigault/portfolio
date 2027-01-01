"use client";

import { useEffect, useState } from "react";
import type { SpotifyStatus as Status } from "@/lib/spotify";

const POLL_INTERVAL = 30_000;

const labels: Record<Status["status"], string> = {
  playing: "Listening to",
  "last-played": "Last played",
  idle: "Nothing playing right now",
  unavailable: "Spotify is unavailable right now",
};

// Keep showing the last known track through failures, without claiming it's still playing.
function mergeStatus(previous: Status | null, next: Status): Status {
  if (next.status === "unavailable" && previous && "track" in previous) {
    return { status: "last-played", track: previous.track };
  }
  return next;
}

export function SpotifyStatus() {
  const [data, setData] = useState<Status | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const apply = (next: Status) => {
      if (!controller.signal.aborted) setData((previous) => mergeStatus(previous, next));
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

  const track = data && "track" in data ? data.track : null;
  const song = track && [track.title, track.artist].filter(Boolean).join(" by ");

  return (
    <section className="home-section" aria-labelledby="listening-heading">
      <h2
        id="listening-heading"
        className="text-foreground mb-8 text-base font-medium tracking-[-0.01em]"
      >
        listening
      </h2>
      <div className="text-muted flex items-start gap-3 text-sm leading-[21px]">
        <svg
          viewBox="0 0 24 24"
          width="21"
          height="21"
          fill="currentColor"
          role="img"
          aria-label="Spotify"
          className="text-foreground shrink-0"
        >
          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
        </svg>
        <p className="min-w-0 [overflow-wrap:anywhere]">
          {data ? labels[data.status] : "Checking Spotify…"}
          {track && (
            <>
              {" "}
              {track.url ? (
                <a
                  href={track.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground underline underline-offset-4"
                >
                  {song}
                </a>
              ) : (
                <span className="text-foreground">{song}</span>
              )}
            </>
          )}
        </p>
      </div>
    </section>
  );
}

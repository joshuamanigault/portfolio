export interface SpotifyTrack {
  title: string;
  artist: string;
  url: string | null;
  /** The album or podcast cover, straight from Spotify. */
  artwork: string | null;
}

export type SpotifyStatus =
  | { status: "playing"; track: SpotifyTrack }
  | { status: "idle" | "unavailable" };

interface SpotifyImage {
  url: string;
  width: number | null;
}

interface SpotifyItem {
  name: string;
  album?: { images?: SpotifyImage[] };
  images?: SpotifyImage[]; // Podcast episodes carry their own cover.
  artists?: { name: string }[];
  show?: { name: string }; // Podcast episodes have a show instead of artists.
  external_urls?: { spotify?: string };
}

const REQUEST_TIMEOUT = 5_000;

let cachedToken: { value: string; expiresAt: number } | undefined;

async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) return cachedToken.value;

  const {
    SPOTIFY_CLIENT_ID: id,
    SPOTIFY_CLIENT_SECRET: secret,
    SPOTIFY_REFRESH_TOKEN: refreshToken,
  } = process.env;
  if (!id || !secret || !refreshToken) {
    throw new Error("Spotify environment variables are not set");
  }

  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT),
  });
  if (!response.ok) {
    // A 400 here usually means the refresh token expired (they last 6 months).
    throw new Error(`Spotify token refresh failed (${response.status})`);
  }

  const data = await response.json();
  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  };
  return cachedToken.value;
}

async function getPlayer(path: string, token: string) {
  const response = await fetch(`https://api.spotify.com/v1/me/player/${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT),
  });
  if (response.status === 204) return null; // Nothing is playing.
  if (!response.ok) throw new Error(`Spotify request failed (${response.status})`);
  return response.json();
}

/** The smallest cover that stays sharp at 100px on a high-density screen. */
function pickArtwork(images: SpotifyImage[] = []): string | null {
  const bySize = [...images].sort((a, b) => (a.width ?? 0) - (b.width ?? 0));
  return (bySize.find(({ width }) => (width ?? 0) >= 200) ?? bySize.at(-1))?.url ?? null;
}

function toTrack(item: SpotifyItem): SpotifyTrack {
  return {
    title: item.name,
    artist: item.artists?.map(({ name }) => name).join(", ") ?? item.show?.name ?? "",
    url: item.external_urls?.spotify ?? null,
    artwork: pickArtwork(item.album?.images ?? item.images),
  };
}

/** What the site owner is listening to right now. Paused counts as idle. */
export async function getSpotifyStatus(): Promise<SpotifyStatus> {
  try {
    const token = await getAccessToken();

    const current = await getPlayer(
      "currently-playing?additional_types=track,episode",
      token
    );
    if (current?.is_playing && current.item) {
      return { status: "playing", track: toTrack(current.item) };
    }
    return { status: "idle" };
  } catch (error) {
    console.error(error);
    return { status: "unavailable" };
  }
}

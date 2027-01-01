import { getSpotifyStatus } from "@/lib/spotify";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await getSpotifyStatus(), {
    // Visitors share one CDN response, so traffic doesn't multiply Spotify calls.
    headers: {
      "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=30",
    },
  });
}

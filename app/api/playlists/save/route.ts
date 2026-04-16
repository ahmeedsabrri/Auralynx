import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import type { NextAuthOptions } from "next-auth";
import { authOptions } from "@/lib/auth/spotify";
import { PlaylistPersistenceService } from "@/services/playlists/playlistPersistence";
import { SpotifyClient } from "@/lib/spotify/client";
import type { SavePlaylistRequestDto, SavePlaylistResponseDto } from "@/types/playlist";
import type { MoodProfile } from "@/types/mood";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as SavePlaylistRequestDto;

    if (body.guestMode) {
      return new NextResponse("Guest mode playlists cannot be saved to Spotify.", { status: 403 });
    }

    const session = await getServerSession(authOptions as NextAuthOptions);

    if (!session || !session.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    if (!body.requestId) {
      return new NextResponse("Missing requestId", { status: 400 });
    }

    const existing = await PlaylistPersistenceService.getRequestWithTracks(body.requestId);

    if (!existing) {
      return new NextResponse("Request not found", { status: 404 });
    }

    const moodProfile = existing.moodProfileJson as unknown as MoodProfile;

    const spotifyUserId = (session as any).spotifyUserId as string | undefined;
    if (!spotifyUserId) {
      return new NextResponse("Missing Spotify user id", { status: 400 });
    }

    const spotify = await SpotifyClient.fromServerSession();

    const playlistName =
      body.name || moodProfile.moodLabel || moodProfile.highLevelMood || "AI Playlist";

    const created = await spotify.createPlaylist(spotifyUserId, {
      name: playlistName,
      public: body.makePublic ?? false,
      description: `AI-crafted playlist for ${moodProfile.moodLabel || moodProfile.highLevelMood}`
    });

    const trackUris = existing.tracks.map((t) => `spotify:track:${t.spotifyTrackId}`);

    await spotify.addTracksToPlaylist(created.id, trackUris);

    await PlaylistPersistenceService.attachSpotifyPlaylistId({
      requestId: existing.id,
      spotifyPlaylistId: created.id
    });

    const response: SavePlaylistResponseDto = {
      playlistId: created.id,
      spotifyUrl: created.external_urls?.spotify ?? `https://open.spotify.com/playlist/${created.id}`
    };

    return NextResponse.json(response);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("/api/playlists/save error", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

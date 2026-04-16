import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import type { NextAuthOptions } from "next-auth";
import { authOptions } from "@/lib/auth/spotify";
import { PlaylistPersistenceService } from "@/services/playlists/playlistPersistence";
import { PlaylistGeneratorService } from "@/services/playlists/playlistGenerator";
import { MoodInterpreterService } from "@/services/mood/moodInterpreter";
import { UserTasteService } from "@/services/user/userTasteService";
import type { RefinePlaylistRequestDto, GeneratePlaylistResponseDto } from "@/types/playlist";
import type { MoodProfile } from "@/types/mood";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as RefinePlaylistRequestDto;
    const guestMode = !!body.guestMode;

    const session = guestMode ? null : await getServerSession(authOptions as NextAuthOptions);

    if (!guestMode && (!session || !session.user)) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    if (!body.requestId || !body.refinementPrompt) {
      return new NextResponse("Missing refinement parameters", { status: 400 });
    }

    const existing = await PlaylistPersistenceService.getRequestWithTracks(body.requestId);

    if (!existing) {
      return new NextResponse("Request not found", { status: 404 });
    }

    const previousMoodProfile = existing.moodProfileJson as unknown as MoodProfile;

    const moodProfile = await MoodInterpreterService.refineMoodProfile({
      refinementMessage: body.refinementPrompt,
      previousMoodProfile
    });

    const userTasteSummary = await UserTasteService.getUserTasteSummary({ guestMode });

    const playlist = await PlaylistGeneratorService.generatePlaylistForMood({
      moodProfile,
      userTasteSummary,
      trackLimit: existing.tracks.length || 25,
      guestMode
    });

    const spotifyUserId = guestMode
      ? "guest-user"
      : ((session as any)?.spotifyUserId as string | undefined);

    const { requestId } = await PlaylistPersistenceService.saveRequest({
      spotifyUserId: spotifyUserId ?? "unknown",
      userEmail: guestMode ? null : (session?.user as any)?.email ?? null,
      userName: guestMode ? "Guest Listener" : session?.user?.name ?? null,
      userImage: guestMode ? null : ((session?.user as any)?.image ?? null),
      moodProfile,
      tracks: playlist.tracks,
      source: "refine",
      parentRequestId: existing.id
    });

    const response: GeneratePlaylistResponseDto = {
      requestId,
      moodProfile,
      playlist
    };

    return NextResponse.json(response);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("/api/playlists/refine error", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

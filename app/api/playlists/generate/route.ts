import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import type { NextAuthOptions } from "next-auth";
import { authOptions } from "@/lib/auth/spotify";
import { UserTasteService } from "@/services/user/userTasteService";
import { MoodInterpreterService } from "@/services/mood/moodInterpreter";
import { PlaylistGeneratorService } from "@/services/playlists/playlistGenerator";
import { PlaylistPersistenceService } from "@/services/playlists/playlistPersistence";
import type {
  GeneratePlaylistRequestDto,
  GeneratePlaylistResponseDto
} from "@/types/playlist";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as GeneratePlaylistRequestDto;
    const guestMode = !!body.guestMode;

    if (!body.prompt || typeof body.prompt !== "string") {
      return new NextResponse("Missing prompt", { status: 400 });
    }

    const session = guestMode ? null : await getServerSession(authOptions as NextAuthOptions);

    if (!guestMode && (!session || !session.user)) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const spotifyUserId = guestMode
      ? "guest-user"
      : ((session as any)?.spotifyUserId as string | undefined);

    if (!guestMode && !spotifyUserId) {
      return new NextResponse("Missing Spotify user id", { status: 400 });
    }

    const userTasteSummary = await UserTasteService.getUserTasteSummary({ guestMode });

    const moodProfile = await MoodInterpreterService.interpretPrompt(
      { userInput: body.prompt, moodSlider: body.moodSlider },
      userTasteSummary
    );

    const playlist = await PlaylistGeneratorService.generatePlaylistForMood({
      moodProfile,
      userTasteSummary,
      trackLimit: body.options?.trackLimit ?? 25,
      guestMode
    });

    const { requestId } = await PlaylistPersistenceService.saveRequest({
      spotifyUserId: spotifyUserId ?? "guest-user",
      userEmail: guestMode ? null : (session?.user as any)?.email ?? null,
      userName: guestMode ? "Guest Listener" : session?.user?.name ?? null,
      userImage: guestMode ? null : ((session?.user as any)?.image ?? null),
      moodProfile,
      tracks: playlist.tracks,
      source: "generate"
    });

    const response: GeneratePlaylistResponseDto = {
      requestId,
      moodProfile,
      playlist
    };

    return NextResponse.json(response);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("/api/playlists/generate error", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

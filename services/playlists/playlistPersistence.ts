import { prisma } from "@/lib/db";
import type { MoodProfile } from "@/types/mood";
import type { TrackSummary } from "@/types/playlist";

export class PlaylistPersistenceService {
  static async saveRequest(args: {
    spotifyUserId: string;
    userEmail?: string | null;
    userName?: string | null;
    userImage?: string | null;
    moodProfile: MoodProfile;
    tracks: TrackSummary[];
    source: "generate" | "refine";
    parentRequestId?: string | null;
  }): Promise<{ requestId: string }> {
    const user = await prisma.user.upsert({
      where: { spotifyId: args.spotifyUserId },
      update: {
        email: args.userEmail ?? undefined,
        name: args.userName ?? undefined,
        image: args.userImage ?? undefined
      },
      create: {
        spotifyId: args.spotifyUserId,
        email: args.userEmail ?? undefined,
        name: args.userName ?? undefined,
        image: args.userImage ?? undefined
      }
    });

    const request = await prisma.playlistRequest.create({
      data: {
        userId: user.id,
        moodProfileJson: args.moodProfile as unknown as any,
        source: args.source,
        parentRequestId: args.parentRequestId ?? null,
        tracks: {
          createMany: {
            data: args.tracks.map((track, index) => ({
              spotifyTrackId: track.id,
              position: index
            }))
          }
        }
      }
    });

    return { requestId: request.id };
  }

  static async getRequestWithTracks(requestId: string) {
    return prisma.playlistRequest.findUnique({
      where: { id: requestId },
      include: { tracks: { orderBy: { position: "asc" } }, user: true }
    });
  }

  static async attachSpotifyPlaylistId(args: {
    requestId: string;
    spotifyPlaylistId: string;
  }) {
    await prisma.playlistRequest.update({
      where: { id: args.requestId },
      data: { spotifyPlaylistId: args.spotifyPlaylistId }
    });
  }
}

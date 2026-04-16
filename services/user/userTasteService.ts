import { SpotifyClient } from "@/lib/spotify/client";
import type { UserTasteSummary } from "@/types/user";
import { GuestTasteService } from "./guestTasteService";

export class UserTasteService {
  static async getUserTasteSummary(args?: { guestMode?: boolean }): Promise<UserTasteSummary> {
    if (args?.guestMode) {
      return GuestTasteService.getTasteSummary();
    }

    const spotify = await SpotifyClient.fromServerSession();

    const [topArtistsRes, topTracksRes] = await Promise.all([
      spotify.getTopArtists({ limit: 30 }),
      spotify.getTopTracks({ limit: 30 })
    ]);

    return {
      topArtists: topArtistsRes.items.map((artist: any) => ({
        id: artist.id,
        name: artist.name,
        genres: artist.genres ?? [],
        popularity: artist.popularity ?? 0
      })),
      topTracks: topTracksRes.items.map((track: any) => ({
        id: track.id,
        name: track.name,
        artistNames: track.artists.map((a: any) => a.name)
      })),
      likedTrackIds: [],
      recentTrackIds: []
    };
  }
}

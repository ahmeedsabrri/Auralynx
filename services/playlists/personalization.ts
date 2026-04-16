import type { TrackSummary } from "@/types/playlist";
import type { UserTasteSummary } from "@/types/user";

export class PersonalizationService {
  static rerankForUser(tracks: TrackSummary[], userTaste: UserTasteSummary | null): TrackSummary[] {
    if (!userTaste) return tracks;

    const favoriteArtistIds = new Set(userTaste.topArtists.map((a) => a.id));

    const scored = tracks.map((track, index) => {
      const isFavoriteArtist = track.artistNames.some((name) =>
        userTaste.topArtists.some(
          (artist) => artist.name.toLowerCase() === name.toLowerCase()
        )
      );

      const familiarityBoost = isFavoriteArtist ? 0.5 : 0;
      const recencyPenalty = index * 0.01;

      const score = 1 + familiarityBoost - recencyPenalty;

      return { track, score };
    });

    scored.sort((a, b) => b.score - a.score);

    const preferred: TrackSummary[] = [];
    const discovery: TrackSummary[] = [];

    for (let i = 0; i < scored.length; i += 1) {
      if (i % 3 === 0) {
        discovery.push(scored[i].track);
      } else {
        preferred.push(scored[i].track);
      }
    }

    return [...preferred, ...discovery];
  }
}

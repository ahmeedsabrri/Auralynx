import { SpotifyClient } from "@/lib/spotify/client";
import type { MoodProfile } from "@/types/mood";
import type { PlaylistPreview, TrackSummary } from "@/types/playlist";
import type { UserTasteSummary } from "@/types/user";
import { PersonalizationService } from "./personalization";
import { demoTrackCatalog } from "./demoCatalog";
import { normalizeMoodProfile } from "@/services/mood/normalizeMoodProfile";

function buildTitleFromMood(mood: MoodProfile): string {
  const main = mood.moodLabel || mood.highLevelMood;
  const context = mood.contextTags[0];
  if (context) {
    return `${main[0]?.toUpperCase() ?? ""}${main.slice(1)} – ${
      context[0]?.toUpperCase() ?? ""
    }${context.slice(1)}`;
  }
  return `${main[0]?.toUpperCase() ?? ""}${main.slice(1)} Session`;
}

function toTrackSummary(spotifyTrack: any): TrackSummary {
  return {
    id: spotifyTrack.id,
    name: spotifyTrack.name,
    artistNames: spotifyTrack.artists?.map((a: any) => a.name) ?? [],
    albumArtUrl: spotifyTrack.album?.images?.[0]?.url,
    previewUrl: spotifyTrack.preview_url ?? null
  };
}

export class PlaylistGeneratorService {
  static async generatePlaylistForMood(args: {
    moodProfile: MoodProfile;
    userTasteSummary: UserTasteSummary | null;
    trackLimit?: number;
    guestMode?: boolean;
  }): Promise<PlaylistPreview> {
    const { userTasteSummary, trackLimit = 25, guestMode = false } = args;
    const moodProfile = normalizeMoodProfile(args.moodProfile, "playlist session");

    let rawTracks: TrackSummary[];

    if (guestMode) {
      rawTracks = demoTrackCatalog
        .map((track) => {
          const energyGap = Math.abs((track.energy ?? 0.5) - moodProfile.energy);
          const valenceGap = Math.abs((track.valence ?? 0.5) - moodProfile.valence);
          const tempoCenter = (moodProfile.tempoBpmRange.min + moodProfile.tempoBpmRange.max) / 2;
          const tempoGap = Math.abs(track.tempo - tempoCenter) / 100;
          const genreBoost = track.genres.filter((genre) =>
            moodProfile.genres.some((moodGenre) => moodGenre.toLowerCase() === genre.toLowerCase())
          ).length;
          const contextBoost = track.contextTags.filter((tag) =>
            moodProfile.contextTags.some((context) => context.toLowerCase() === tag.toLowerCase())
          ).length;
          const avoidGenrePenalty = track.genres.some((genre) =>
            moodProfile.avoidGenres?.some((avoidGenre) => avoidGenre.toLowerCase() === genre.toLowerCase())
          )
            ? 2
            : 0;
          const avoidArtistPenalty = track.artistNames.some((artistName) =>
            moodProfile.avoidArtists?.some((avoidArtist) => avoidArtist.toLowerCase() === artistName.toLowerCase())
          )
            ? 2
            : 0;

          return {
            track,
            score:
              3 -
              energyGap -
              valenceGap -
              tempoGap +
              genreBoost * 0.6 +
              contextBoost * 0.4 -
              avoidGenrePenalty -
              avoidArtistPenalty
          };
        })
        .sort((a, b) => b.score - a.score)
        .map(({ track }) => track);
    } else {
      const spotify = await SpotifyClient.fromServerSession();

      const seedArtistIds: string[] = [];
      if (userTasteSummary?.topArtists?.length) {
        seedArtistIds.push(userTasteSummary.topArtists[0].id);
        if (userTasteSummary.topArtists[1]) {
          seedArtistIds.push(userTasteSummary.topArtists[1].id);
        }
      }

      const seedGenres = moodProfile.genres.slice(0, 3);

      const recs = await spotify.getRecommendations({
        seed_artists: seedArtistIds,
        seed_genres: seedGenres,
        limit: Math.max(trackLimit * 2, 40),
        target_energy: moodProfile.energy,
        target_valence: moodProfile.valence,
        min_tempo: moodProfile.tempoBpmRange.min,
        max_tempo: moodProfile.tempoBpmRange.max
      });

      rawTracks = (recs.tracks ?? []).map(toTrackSummary);
    }

    const reranked = PersonalizationService.rerankForUser(rawTracks, userTasteSummary).slice(
      0,
      trackLimit
    );

    const titleSuggestion = buildTitleFromMood(moodProfile);

    const explanation =
      moodProfile.notesForExplanation ||
      `Curated for a ${moodProfile.moodLabel || moodProfile.highLevelMood} vibe with ${
        moodProfile.energy > 0.6 ? "higher" : "gentle"
      } energy and ${moodProfile.genres.slice(0, 2).join(" / ") || "genre-blended"} tones.`;

    return {
      id: `preview_${Date.now()}`,
      titleSuggestion,
      explanation,
      tracks: reranked,
      moodProfile
    };
  }
}

export interface UserTasteSummary {
  topArtists: Array<{
    id: string;
    name: string;
    genres: string[];
    popularity: number;
  }>;
  topTracks: Array<{
    id: string;
    name: string;
    artistNames: string[];
  }>;
  likedTrackIds: string[];
  recentTrackIds: string[];
}

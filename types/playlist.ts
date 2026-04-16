import type { MoodProfile } from "@/types/mood";

export interface TrackSummary {
  id: string;
  name: string;
  artistNames: string[];
  albumArtUrl?: string;
  previewUrl?: string | null;
  energy?: number;
  valence?: number;
}

export interface PlaylistPreview {
  id: string;
  titleSuggestion: string;
  explanation: string;
  tracks: TrackSummary[];
  moodProfile: MoodProfile;
}

export interface GeneratePlaylistRequestDto {
  prompt: string;
  moodSlider?: number;
  guestMode?: boolean;
  options?: {
    trackLimit?: number;
    allowExplicit?: boolean;
  };
}

export interface GeneratePlaylistResponseDto {
  requestId: string;
  moodProfile: MoodProfile;
  playlist: PlaylistPreview;
}

export interface RefinePlaylistRequestDto {
  requestId: string;
  refinementPrompt: string;
  guestMode?: boolean;
}

export interface SavePlaylistRequestDto {
  requestId: string;
  name?: string;
  makePublic?: boolean;
  guestMode?: boolean;
}

export interface SavePlaylistResponseDto {
  playlistId: string;
  spotifyUrl: string;
}

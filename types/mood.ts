export type HighLevelMood =
  | "happy"
  | "sad"
  | "aggressive"
  | "calm"
  | "nostalgic"
  | "romantic"
  | "focused"
  | "mixed";

export interface MoodProfile {
  moodLabel: string;
  highLevelMood: HighLevelMood;
  energy: number; // 0-1
  valence: number; // 0-1 (sad to happy)
  tempoBpmRange: { min: number; max: number };
  genres: string[];
  contextTags: string[];
  vocalPreference?: "instrumental" | "vocal" | "mixed";
  explicitAllowed?: boolean;
  eraHints?: string[];
  languageHints?: string[];
  avoidGenres?: string[];
  avoidArtists?: string[];
  preferArtists?: string[];
  notesForExplanation?: string;
}

export interface MoodInterpretationInput {
  userInput: string;
  moodSlider?: number | null;
}

export interface MoodRefinementInput {
  refinementMessage: string;
  previousMoodProfile: MoodProfile;
}

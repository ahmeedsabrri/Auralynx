import type { MoodProfile } from "@/types/mood";
import type { UserTasteSummary } from "@/types/user";

export function buildMoodInterpretationPrompt(args: {
  userInput: string;
  moodSlider?: number | null;
  userTasteSummary: UserTasteSummary | null;
}): { system: string; user: string } {
  const { userInput, moodSlider, userTasteSummary } = args;

  const system = [
    "You are an AI music mood interpreter.",
    "You convert natural language into a structured JSON mood profile for Spotify playlist generation.",
    "Only output valid JSON, with no extra commentary.",
    "Use subtlety: 'sad but hopeful' should be mid valence, not extreme.",
    "Respect explicit constraints like 'no rap', 'instrumental only', 'no sad breakup songs'."
  ].join(" ");

  const userTasteSnippet = userTasteSummary
    ? `User top artists: ${userTasteSummary.topArtists
        .slice(0, 5)
        .map((a) => `${a.name} (${a.genres.join("/")})`)
        .join(", ")}. User top tracks: ${userTasteSummary.topTracks
        .slice(0, 5)
        .map((t) => `${t.name} by ${t.artistNames.join(", ")}`)
        .join(", ")}.`
    : "User taste is unknown.";

  const user = `User mood description: "${userInput}"\nMood slider (0-1, lower = calmer, higher = more intense): ${
    typeof moodSlider === "number" ? moodSlider.toFixed(2) : "null"
  }\n${userTasteSnippet}\n\nReturn a JSON object matching the MoodProfile TypeScript type.`;

  return { system, user };
}

export function buildMoodRefinementPrompt(args: {
  refinementMessage: string;
  previousMoodProfile: MoodProfile;
}): { system: string; user: string } {
  const { refinementMessage, previousMoodProfile } = args;

  const system = [
    "You refine existing mood profiles for Spotify playlists.",
    "You adjust the previous profile minimally to satisfy the refinement.",
    "Preserve context like 'late night drive' unless explicitly changed.",
    "Only output valid JSON matching MoodProfile."
  ].join(" ");

  const user = `Previous mood profile JSON: ${JSON.stringify(
    previousMoodProfile
  )}\nRefinement message from user: "${refinementMessage}"`;

  return { system, user };
}

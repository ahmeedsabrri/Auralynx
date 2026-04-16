import type { HighLevelMood, MoodProfile } from "@/types/mood";

const validHighLevelMoods: HighLevelMood[] = [
  "happy",
  "sad",
  "aggressive",
  "calm",
  "nostalgic",
  "romantic",
  "focused",
  "mixed"
];

function clamp(value: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value));
}

function normalizeStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback;

  const normalized = value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);

  return normalized.length ? Array.from(new Set(normalized)) : fallback;
}

function toNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function inferFallbackMoodProfile(text: string, moodSlider?: number | null): MoodProfile {
  const normalized = text.toLowerCase();
  const energyWords = ["energetic", "hype", "gym", "party", "run", "aggressive", "intense"];
  const calmWords = ["calm", "soft", "quiet", "study", "focus", "sleep", "gentle"];
  const happyWords = ["happy", "bright", "joy", "sunny", "fun", "uplifting"];
  const sadWords = ["sad", "heartbreak", "lonely", "melancholy", "cry", "blue"];
  const nostalgicWords = ["nostalgic", "memory", "old", "retro", "throwback"];
  const romanticWords = ["romantic", "love", "date", "intimate"];
  const focusedWords = ["focus", "study", "work", "coding", "deep work"];
  const aggressiveWords = ["aggressive", "rage", "angry", "heavy"];

  let energy = typeof moodSlider === "number" ? clamp(0.2 + moodSlider * 0.65) : 0.5;
  let valence = 0.5;

  if (energyWords.some((word) => normalized.includes(word))) energy += 0.2;
  if (calmWords.some((word) => normalized.includes(word))) energy -= 0.2;
  if (happyWords.some((word) => normalized.includes(word))) valence += 0.2;
  if (sadWords.some((word) => normalized.includes(word))) valence -= 0.22;

  energy = clamp(energy);
  valence = clamp(valence);

  let highLevelMood: MoodProfile["highLevelMood"] = "mixed";
  if (aggressiveWords.some((word) => normalized.includes(word))) highLevelMood = "aggressive";
  else if (focusedWords.some((word) => normalized.includes(word))) highLevelMood = "focused";
  else if (romanticWords.some((word) => normalized.includes(word))) highLevelMood = "romantic";
  else if (nostalgicWords.some((word) => normalized.includes(word))) highLevelMood = "nostalgic";
  else if (sadWords.some((word) => normalized.includes(word))) highLevelMood = "sad";
  else if (calmWords.some((word) => normalized.includes(word))) highLevelMood = "calm";
  else if (happyWords.some((word) => normalized.includes(word))) highLevelMood = "happy";

  const genres = Array.from(
    new Set([
      highLevelMood === "aggressive" ? "rock" : "",
      highLevelMood === "focused" ? "lofi" : "",
      highLevelMood === "romantic" ? "soul" : "",
      highLevelMood === "nostalgic" ? "indie" : "",
      energy > 0.65 ? "electronic" : "ambient",
      valence > 0.6 ? "indie pop" : "dream pop"
    ].filter(Boolean))
  );

  const contextTags = Array.from(
    new Set(
      ["night drive", "study", "late night", "sunset", "gym", "rain", "romantic"].filter((tag) =>
        normalized.includes(tag)
      )
    )
  );

  const tempoBase = Math.round(70 + energy * 70);

  return {
    moodLabel: text.trim().slice(0, 40) || "guest vibe",
    highLevelMood,
    energy,
    valence,
    tempoBpmRange: {
      min: Math.max(60, tempoBase - 12),
      max: Math.min(160, tempoBase + 12)
    },
    genres: genres.length ? genres : ["indie", "electronic", "dream pop"],
    contextTags: contextTags.length ? contextTags : ["guest session"],
    vocalPreference: normalized.includes("instrumental") ? "instrumental" : "mixed",
    explicitAllowed: !normalized.includes("clean only"),
    eraHints: [],
    languageHints: [],
    avoidGenres: normalized.includes("no rap") ? ["rap", "hip-hop"] : [],
    avoidArtists: [],
    preferArtists: [],
    notesForExplanation: "Built in guest mode using the local mood interpreter."
  };
}

export function normalizeMoodProfile(
  value: unknown,
  fallbackText: string,
  moodSlider?: number | null
): MoodProfile {
  const fallback = inferFallbackMoodProfile(fallbackText, moodSlider);
  const candidate = value && typeof value === "object" ? (value as Record<string, unknown>) : {};

  const energy = clamp(toNumber(candidate.energy, fallback.energy));
  const valence = clamp(toNumber(candidate.valence, fallback.valence));

  const tempoCandidate =
    candidate.tempoBpmRange && typeof candidate.tempoBpmRange === "object"
      ? (candidate.tempoBpmRange as Record<string, unknown>)
      : {};

  const tempoMin = Math.max(60, toNumber(tempoCandidate.min, fallback.tempoBpmRange.min));
  const tempoMax = Math.min(200, toNumber(tempoCandidate.max, fallback.tempoBpmRange.max));

  const highLevelMood = validHighLevelMoods.includes(candidate.highLevelMood as HighLevelMood)
    ? (candidate.highLevelMood as HighLevelMood)
    : fallback.highLevelMood;

  return {
    moodLabel:
      typeof candidate.moodLabel === "string" && candidate.moodLabel.trim()
        ? candidate.moodLabel.trim()
        : fallback.moodLabel,
    highLevelMood,
    energy,
    valence,
    tempoBpmRange: {
      min: Math.min(tempoMin, tempoMax),
      max: Math.max(tempoMin, tempoMax)
    },
    genres: normalizeStringArray(candidate.genres, fallback.genres),
    contextTags: normalizeStringArray(candidate.contextTags, fallback.contextTags),
    vocalPreference:
      candidate.vocalPreference === "instrumental" ||
      candidate.vocalPreference === "vocal" ||
      candidate.vocalPreference === "mixed"
        ? candidate.vocalPreference
        : fallback.vocalPreference,
    explicitAllowed:
      typeof candidate.explicitAllowed === "boolean"
        ? candidate.explicitAllowed
        : fallback.explicitAllowed,
    eraHints: normalizeStringArray(candidate.eraHints, fallback.eraHints ?? []),
    languageHints: normalizeStringArray(candidate.languageHints, fallback.languageHints ?? []),
    avoidGenres: normalizeStringArray(candidate.avoidGenres, fallback.avoidGenres ?? []),
    avoidArtists: normalizeStringArray(candidate.avoidArtists, fallback.avoidArtists ?? []),
    preferArtists: normalizeStringArray(candidate.preferArtists, fallback.preferArtists ?? []),
    notesForExplanation:
      typeof candidate.notesForExplanation === "string" && candidate.notesForExplanation.trim()
        ? candidate.notesForExplanation.trim()
        : fallback.notesForExplanation
  };
}

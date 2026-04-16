import { getOpenAIClient } from "@/lib/ai/openai-client";
import { buildMoodInterpretationPrompt, buildMoodRefinementPrompt } from "@/lib/ai/prompts";
import type { MoodInterpretationInput, MoodProfile, MoodRefinementInput } from "@/types/mood";
import type { UserTasteSummary } from "@/types/user";
import { normalizeMoodProfile } from "./normalizeMoodProfile";

function hasUsableOpenAIKey() {
  const apiKey = process.env.OPENAI_API_KEY;
  return !!apiKey && apiKey !== "your-openai-api-key";
}

async function callModelAsJson<T>(system: string, user: string): Promise<T> {
  const client = getOpenAIClient();
  const response = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
    messages: [
      { role: "system", content: system },
      { role: "user", content: user }
    ],
    response_format: { type: "json_object" }
  });

  const message = response.choices[0]?.message?.content;
  if (!message) {
    throw new Error("Empty response from AI model");
  }

  return JSON.parse(message) as T;
}

export class MoodInterpreterService {
  static async interpretPrompt(
    input: MoodInterpretationInput,
    userTasteSummary: UserTasteSummary | null
  ): Promise<MoodProfile> {
    if (!hasUsableOpenAIKey()) {
      return normalizeMoodProfile({}, input.userInput, input.moodSlider ?? null);
    }

    const { system, user } = buildMoodInterpretationPrompt({
      userInput: input.userInput,
      moodSlider: input.moodSlider ?? null,
      userTasteSummary
    });

    const profile = await callModelAsJson<unknown>(system, user);

    return normalizeMoodProfile(profile, input.userInput, input.moodSlider ?? null);
  }

  static async refineMoodProfile(args: MoodRefinementInput): Promise<MoodProfile> {
    if (!hasUsableOpenAIKey()) {
      return normalizeMoodProfile(
        args.previousMoodProfile,
        `${args.previousMoodProfile.moodLabel} ${args.refinementMessage}`,
        args.previousMoodProfile.energy
      );
    }

    const { system, user } = buildMoodRefinementPrompt({
      refinementMessage: args.refinementMessage,
      previousMoodProfile: args.previousMoodProfile
    });

    const profile = await callModelAsJson<unknown>(system, user);
    return normalizeMoodProfile(
      profile,
      `${args.previousMoodProfile.moodLabel} ${args.refinementMessage}`,
      args.previousMoodProfile.energy
    );
  }
}

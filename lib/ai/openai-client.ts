import OpenAI from "openai";
import { getEnv } from "@/config/env";

let client: OpenAI | null = null;

export function getOpenAIClient() {
  if (!client) {
    client = new OpenAI({
      apiKey: getEnv("OPENAI_API_KEY"),
      baseURL: process.env.OPENAI_BASE_URL || undefined
    });
  }
  return client;
}

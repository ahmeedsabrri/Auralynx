export type RequiredEnvKey =
  | "NEXTAUTH_SECRET"
  | "NEXTAUTH_URL"
  | "SPOTIFY_CLIENT_ID"
  | "SPOTIFY_CLIENT_SECRET"
  | "OPENAI_API_KEY"
  | "DATABASE_URL";

const requiredKeys: RequiredEnvKey[] = [
  "NEXTAUTH_SECRET",
  "NEXTAUTH_URL",
  "SPOTIFY_CLIENT_ID",
  "SPOTIFY_CLIENT_SECRET",
  "OPENAI_API_KEY",
  "DATABASE_URL"
];

export function getEnv(key: RequiredEnvKey): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required env var: ${key}`);
  }
  return value;
}

export function assertEnv() {
  for (const key of requiredKeys) {
    if (!process.env[key]) {
      // Do not throw here to allow build-time linting; runtime paths will throw via getEnv.
      // eslint-disable-next-line no-console
      console.warn(`[env] ${key} is not set`);
    }
  }
}

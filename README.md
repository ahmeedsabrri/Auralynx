# Auralynx – AI Music Companion

An AI-powered Spotify playlist generator that turns natural language mood descriptions into deeply personalized playlists.

## Tech Stack

- Next.js (App Router, TypeScript)
- Tailwind CSS
- NextAuth (Spotify provider)
- Zustand for client state
- PostgreSQL via Prisma (planned)
- OpenAI (or compatible) for mood parsing

## Getting Started With Docker

This project can run fully in Docker, so you do not need Node.js, `npm`, or `npx` installed on your machine.

1. Copy the Docker env template:

   ```bash
   cp .env.docker.example .env.docker
   ```

2. Fill in the values inside `.env.docker`.

For a Gemini key, use:

```env
OPENAI_API_KEY=your-gemini-api-key
OPENAI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
OPENAI_MODEL=gemini-3-flash-preview
```

3. If you are using Spotify auth, add this redirect URI in your Spotify app settings:

   ```text
   http://127.0.0.1:3000/api/auth/callback/spotify
   ```

4. Start the app and database:

   ```bash
   docker compose up --build
   ```

The app will be available at `http://127.0.0.1:3000`.

If Spotify auth is unavailable, you can now continue as a guest. Guest mode uses a local taste profile, a demo track catalog, and disables saving playlists back to Spotify.

The `app` container will:

- install dependencies
- generate the Prisma client
- push the Prisma schema to Postgres
- start the Next.js dev server

The database runs in a separate Postgres container with persistent Docker volume storage.

## Optional Local Node Workflow

1. Install dependencies:

   ```bash
   npm install
   ```

2. Set environment variables in `.env.local` (see placeholders in `config/env.ts`).

3. Run the dev server:

   ```bash
   npm run dev
   ```

This repo is structured with a clear separation between API route handlers, service layer, and integration clients to keep the AI playlist pipeline maintainable and testable.

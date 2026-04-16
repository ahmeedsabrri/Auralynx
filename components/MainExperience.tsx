"use client";

import { useEffect, useState } from "react";
import { useChatStore } from "@/state/useChatStore";
import type { GeneratePlaylistResponseDto, SavePlaylistResponseDto } from "@/types/playlist";

interface UserProfile {
  displayName: string;
  imageUrl?: string | null;
  country?: string | null;
}

function uuid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

const GUEST_MODE_STORAGE_KEY = "auralynx-guest-mode";
const guestProfile: UserProfile = {
  displayName: "Guest Listener",
  country: "Guest Mode"
};

export function MainExperience() {
  const [authMode, setAuthMode] = useState<"spotify" | "guest" | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [input, setInput] = useState("");
  const [moodSlider, setMoodSlider] = useState(0.5);
  const [refinement, setRefinement] = useState("");
  const [saveResult, setSaveResult] = useState<SavePlaylistResponseDto | null>(null);

  const { messages, currentPlaylist, lastRequestId, isLoading, addMessage, setPlaylist, setLoading, reset } =
    useChatStore();

  useEffect(() => {
    async function fetchProfile() {
      try {
        if (window.localStorage.getItem(GUEST_MODE_STORAGE_KEY) === "true") {
          setUserProfile(guestProfile);
          setAuthMode("guest");
          return;
        }

        const res = await fetch("/api/user/profile");
        if (res.ok) {
          const data = (await res.json()) as UserProfile;
          setUserProfile(data);
          setAuthMode("spotify");
        }
      } finally {
        setCheckingAuth(false);
      }
    }

    fetchProfile();
  }, []);

  const isGuestMode = authMode === "guest";
  const isSignedIn = !!userProfile;

  function enableGuestMode() {
    window.localStorage.setItem(GUEST_MODE_STORAGE_KEY, "true");
    reset();
    setSaveResult(null);
    setUserProfile(guestProfile);
    setAuthMode("guest");
    setCheckingAuth(false);
  }

  function disableGuestMode() {
    window.localStorage.removeItem(GUEST_MODE_STORAGE_KEY);
    reset();
    setSaveResult(null);
    setUserProfile(null);
    setAuthMode(null);
    setCheckingAuth(false);
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    setSaveResult(null);

    const prompt = input.trim();
    setInput("");

    addMessage({ id: uuid(), role: "user", text: prompt });
    setLoading(true);

    try {
      const res = await fetch("/api/playlists/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, moodSlider, guestMode: isGuestMode })
      });

      if (!res.ok) {
        addMessage({
          id: uuid(),
          role: "assistant",
          text: "Something went wrong generating your playlist. Please try again."
        });
        return;
      }

      const data = (await res.json()) as GeneratePlaylistResponseDto;
      setPlaylist(data.playlist, data.requestId);
      addMessage({
        id: uuid(),
        role: "assistant",
        text: data.playlist.explanation
      });
    } catch (error) {
      addMessage({
        id: uuid(),
        role: "assistant",
        text: "Network error while generating playlist."
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleRefine(e: React.FormEvent) {
    e.preventDefault();
    if (!refinement.trim() || !lastRequestId || isLoading) return;

    const refinementPrompt = refinement.trim();
    setRefinement("");
    setSaveResult(null);

    addMessage({ id: uuid(), role: "user", text: refinementPrompt });
    setLoading(true);

    try {
      const res = await fetch("/api/playlists/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId: lastRequestId, refinementPrompt, guestMode: isGuestMode })
      });

      if (!res.ok) {
        addMessage({
          id: uuid(),
          role: "assistant",
          text: "Couldn't refine this playlist. Try a different instruction."
        });
        return;
      }

      const data = (await res.json()) as GeneratePlaylistResponseDto;
      setPlaylist(data.playlist, data.requestId);
      addMessage({
        id: uuid(),
        role: "assistant",
        text: data.playlist.explanation
      });
    } catch (error) {
      addMessage({
        id: uuid(),
        role: "assistant",
        text: "Network error while refining playlist."
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!lastRequestId || !currentPlaylist || isLoading) return;

    if (isGuestMode) {
      addMessage({
        id: uuid(),
        role: "assistant",
        text: "Guest mode can generate and refine playlists, but saving to Spotify is disabled."
      });
      return;
    }

    setLoading(true);
    setSaveResult(null);

    try {
      const res = await fetch("/api/playlists/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId: lastRequestId,
          name: currentPlaylist.titleSuggestion,
          makePublic: false,
          guestMode: isGuestMode
        })
      });

      if (!res.ok) {
        const message = await res.text();
        addMessage({
          id: uuid(),
          role: "assistant",
          text: message || "Couldn't save this playlist to Spotify."
        });
        return;
      }

      const data = (await res.json()) as SavePlaylistResponseDto;
      setSaveResult(data);
      addMessage({
        id: uuid(),
        role: "assistant",
        text: "Playlist saved to your Spotify."
      });
    } catch (error) {
      addMessage({
        id: uuid(),
        role: "assistant",
        text: "Network error while saving playlist."
      });
    } finally {
      setLoading(false);
    }
  }

  if (checkingAuth) {
    return (
      <div className="flex flex-col items-center gap-4 text-sm text-gray-400">
        <div className="h-10 w-10 animate-pulse rounded-full bg-gray-700" />
        <p>Warming up your AI music companion...</p>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="flex flex-col items-center gap-6 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Auralynx – AI Music Companion</h1>
        <p className="max-w-xl text-sm text-gray-300">
          Describe your mood in your own words and let an emotionally intelligent AI craft a
          deeply personalized Spotify playlist for you. No filters. No sliders. Just how you
          feel.
        </p>
        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <a
            href="/api/auth/signin"
            onClick={disableGuestMode}
            className="rounded-full bg-emerald-500 px-6 py-2 text-sm font-medium text-black shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400"
          >
            Sign in with Spotify
          </a>
          <button
            type="button"
            onClick={enableGuestMode}
            className="rounded-full border border-white/15 px-6 py-2 text-sm font-medium text-gray-100 transition hover:border-emerald-400/60 hover:bg-white/5"
          >
            Continue as Guest
          </button>
        </div>
        <p className="text-xs text-gray-500">We only use your data to personalize your playlists.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-emerald-400">
            {isGuestMode ? "Guest session" : "Now listening as"}
          </p>
          <h1 className="text-xl font-semibold">{userProfile?.displayName}</h1>
          <p className="text-xs text-gray-400">
            {isGuestMode
              ? "Demo mode uses a local taste profile and mock catalog so you can explore the app without Spotify."
              : "Describe your moment, Auralynx does the rest."}
          </p>
          {isGuestMode && (
            <a
              href="/api/auth/signin"
              onClick={disableGuestMode}
              className="mt-2 inline-block text-xs text-emerald-300 underline-offset-2 hover:underline"
            >
              Use Spotify instead
            </a>
          )}
        </div>
        {userProfile?.imageUrl && (
          <img
            src={userProfile.imageUrl}
            alt={userProfile.displayName}
            className="h-10 w-10 rounded-full border border-emerald-400/60 object-cover"
          />
        )}
      </header>

      <section className="flex flex-col gap-4 rounded-2xl border border-white/5 bg-white/5 p-4 shadow-xl shadow-emerald-500/10 backdrop-blur">
        <div className="flex flex-col gap-3">
          <form onSubmit={handleGenerate} className="flex flex-col gap-3">
            <label className="text-xs font-medium uppercase tracking-[0.2em] text-gray-400">
              Tell me about your mood
            </label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. Late night drive, nostalgic but not too sad"
              rows={3}
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm outline-none ring-emerald-500/40 focus:border-emerald-400 focus:ring"
            />

            <div className="flex items-center justify-between gap-4 text-xs text-gray-400">
              <div className="flex flex-1 items-center gap-2">
                <span className="whitespace-nowrap text-[0.65rem] uppercase tracking-[0.2em]">
                  Mood intensity
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={moodSlider}
                  onChange={(e) => setMoodSlider(parseFloat(e.target.value))}
                  className="flex-1"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-medium text-black shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400 disabled:opacity-60"
              >
                {isLoading ? "Crafting..." : "Generate playlist"}
              </button>
            </div>
          </form>
        </div>

        {messages.length > 0 && (
          <div className="mt-2 flex max-h-60 flex-col gap-2 overflow-y-auto rounded-xl bg-black/20 p-3 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={
                  m.role === "user"
                    ? "ml-auto max-w-[80%] rounded-2xl bg-emerald-500 px-3 py-1.5 text-black"
                    : "mr-auto max-w-[80%] rounded-2xl bg-white/5 px-3 py-1.5 text-gray-100"
                }
              >
                {m.text}
              </div>
            ))}
          </div>
        )}
      </section>

      {currentPlaylist && (
        <section className="flex flex-col gap-4 rounded-2xl border border-white/5 bg-black/40 p-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-emerald-400">Your mix</p>
              <h2 className="text-lg font-semibold">{currentPlaylist.titleSuggestion}</h2>
              <p className="text-xs text-gray-300">{currentPlaylist.explanation}</p>
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto rounded-xl border border-white/5 bg-white/5">
            <ul className="divide-y divide-white/5 text-xs">
              {currentPlaylist.tracks.map((track, index) => (
                <li key={track.id} className="flex items-center gap-3 px-3 py-2">
                  <span className="w-5 text-[0.6rem] text-gray-500">{index + 1}</span>
                  {track.albumArtUrl ? (
                    <img
                      src={track.albumArtUrl}
                      alt={track.name}
                      className="h-8 w-8 flex-none rounded-sm object-cover"
                    />
                  ) : (
                    <div className="h-8 w-8 flex-none rounded-sm bg-gray-700" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.75rem] font-medium text-gray-50">
                      {track.name}
                    </p>
                    <p className="truncate text-[0.7rem] text-gray-400">
                      {track.artistNames.join(", ")}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <form onSubmit={handleRefine} className="flex flex-col gap-2 text-xs">
            <label className="text-[0.65rem] font-medium uppercase tracking-[0.2em] text-gray-400">
              Refine the vibe
            </label>
            <div className="flex gap-2">
              <input
                value={refinement}
                onChange={(e) => setRefinement(e.target.value)}
                placeholder="e.g. More energetic, less rap"
                className="flex-1 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-xs outline-none ring-emerald-500/40 focus:border-emerald-400 focus:ring"
              />
              <button
                type="submit"
                disabled={!lastRequestId || isLoading}
                className="whitespace-nowrap rounded-full border border-emerald-400/70 px-3 py-1.5 text-[0.7rem] font-medium text-emerald-300 hover:bg-emerald-500/10 disabled:opacity-60"
              >
                Refine
              </button>
            </div>
          </form>

          <div className="mt-2 flex items-center justify-between gap-3 text-xs">
            <button
              type="button"
              onClick={handleSave}
              disabled={!lastRequestId || isLoading || isGuestMode}
              className="rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-medium text-black shadow-lg shadow-emerald-500/30 hover:bg-emerald-400 disabled:opacity-60"
            >
              {isGuestMode ? "Save disabled in guest mode" : "Save to Spotify"}
            </button>
            {saveResult && (
              <a
                href={saveResult.spotifyUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[0.7rem] text-emerald-300 underline-offset-2 hover:underline"
              >
                Open in Spotify
              </a>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

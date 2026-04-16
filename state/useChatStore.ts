import { create } from "zustand";
import type { PlaylistPreview } from "@/types/playlist";

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
}

interface ChatState {
  messages: ChatMessage[];
  currentPlaylist: PlaylistPreview | null;
  lastRequestId: string | null;
  isLoading: boolean;
  addMessage: (message: ChatMessage) => void;
  setPlaylist: (playlist: PlaylistPreview | null, requestId: string | null) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  currentPlaylist: null,
  lastRequestId: null,
  isLoading: false,
  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message]
    })),
  setPlaylist: (playlist, requestId) =>
    set(() => ({
      currentPlaylist: playlist,
      lastRequestId: requestId
    })),
  setLoading: (loading) => set(() => ({ isLoading: loading })),
  reset: () =>
    set(() => ({
      messages: [],
      currentPlaylist: null,
      lastRequestId: null,
      isLoading: false
    }))
}));

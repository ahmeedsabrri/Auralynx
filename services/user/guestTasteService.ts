import type { UserTasteSummary } from "@/types/user";

export class GuestTasteService {
  static getTasteSummary(): UserTasteSummary {
    return {
      topArtists: [
        { id: "guest-1", name: "Khruangbin", genres: ["indie", "funk", "psychedelic"], popularity: 72 },
        { id: "guest-2", name: "Bonobo", genres: ["downtempo", "electronic", "ambient"], popularity: 68 },
        { id: "guest-3", name: "The xx", genres: ["indie pop", "dream pop"], popularity: 74 },
        { id: "guest-4", name: "Fred again..", genres: ["electronic", "uk garage"], popularity: 77 },
        { id: "guest-5", name: "Men I Trust", genres: ["indie", "dream pop"], popularity: 66 }
      ],
      topTracks: [
        { id: "guest-track-1", name: "Moonlit Signals", artistNames: ["Velvet Coast"] },
        { id: "guest-track-2", name: "Static Bloom", artistNames: ["Nordline"] },
        { id: "guest-track-3", name: "Neon Return", artistNames: ["Passenger Valley"] },
        { id: "guest-track-4", name: "Slow Orbit", artistNames: ["Blue Arcade"] },
        { id: "guest-track-5", name: "Soft Collision", artistNames: ["Late June Club"] }
      ],
      likedTrackIds: [],
      recentTrackIds: []
    };
  }
}

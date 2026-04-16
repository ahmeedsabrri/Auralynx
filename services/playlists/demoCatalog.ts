import type { TrackSummary } from "@/types/playlist";

export interface DemoTrack extends TrackSummary {
  tempo: number;
  genres: string[];
  contextTags: string[];
}

export const demoTrackCatalog: DemoTrack[] = [
  { id: "demo-1", name: "Neon Return", artistNames: ["Passenger Valley"], energy: 0.73, valence: 0.62, tempo: 118, genres: ["indie", "synthpop"], contextTags: ["night drive", "city lights"] },
  { id: "demo-2", name: "Soft Collision", artistNames: ["Late June Club"], energy: 0.41, valence: 0.58, tempo: 92, genres: ["dream pop", "indie"], contextTags: ["late night", "romantic"] },
  { id: "demo-3", name: "Velvet Static", artistNames: ["Blue Arcade"], energy: 0.64, valence: 0.49, tempo: 110, genres: ["alt pop", "electronic"], contextTags: ["focus", "night drive"] },
  { id: "demo-4", name: "Afterglow Theory", artistNames: ["Signal Parks"], energy: 0.57, valence: 0.71, tempo: 114, genres: ["indie pop", "funk"], contextTags: ["sunset", "happy"] },
  { id: "demo-5", name: "Rain on the Overpass", artistNames: ["North Avenue"], energy: 0.36, valence: 0.29, tempo: 84, genres: ["ambient", "indie"], contextTags: ["rain", "sad"] },
  { id: "demo-6", name: "Slow Orbit", artistNames: ["Blue Arcade"], energy: 0.28, valence: 0.45, tempo: 78, genres: ["ambient", "downtempo"], contextTags: ["study", "calm"] },
  { id: "demo-7", name: "Engine Heart", artistNames: ["Castline"], energy: 0.82, valence: 0.67, tempo: 128, genres: ["electronic", "dance"], contextTags: ["workout", "confident"] },
  { id: "demo-8", name: "Golden Signals", artistNames: ["Solar Quiet"], energy: 0.61, valence: 0.77, tempo: 116, genres: ["funk", "pop"], contextTags: ["happy", "summer"] },
  { id: "demo-9", name: "Night Study", artistNames: ["Mirror District"], energy: 0.39, valence: 0.52, tempo: 88, genres: ["lofi", "indie"], contextTags: ["study", "focus"] },
  { id: "demo-10", name: "Paper Moons", artistNames: ["Velvet Coast"], energy: 0.34, valence: 0.63, tempo: 86, genres: ["acoustic", "folk"], contextTags: ["morning", "calm"] },
  { id: "demo-11", name: "Redline Reverie", artistNames: ["Static Youth"], energy: 0.87, valence: 0.54, tempo: 132, genres: ["rock", "indie"], contextTags: ["night drive", "aggressive"] },
  { id: "demo-12", name: "Fading Polaroids", artistNames: ["June Museum"], energy: 0.32, valence: 0.35, tempo: 80, genres: ["indie", "dream pop"], contextTags: ["nostalgic", "sad"] },
  { id: "demo-13", name: "Glass Horizon", artistNames: ["North Avenue"], energy: 0.52, valence: 0.47, tempo: 101, genres: ["electronic", "ambient"], contextTags: ["focus", "late night"] },
  { id: "demo-14", name: "Summer in Reverse", artistNames: ["Golden Youth"], energy: 0.68, valence: 0.81, tempo: 120, genres: ["pop", "indie pop"], contextTags: ["happy", "road trip"] },
  { id: "demo-15", name: "Parallel Hearts", artistNames: ["Tender Islands"], energy: 0.44, valence: 0.69, tempo: 96, genres: ["rnb", "soul"], contextTags: ["romantic", "evening"] },
  { id: "demo-16", name: "Cold Sparks", artistNames: ["Iron Bloom"], energy: 0.79, valence: 0.31, tempo: 126, genres: ["electronic", "industrial"], contextTags: ["aggressive", "gym"] },
  { id: "demo-17", name: "Library Lights", artistNames: ["Quiet Harbor"], energy: 0.23, valence: 0.56, tempo: 72, genres: ["ambient", "classical"], contextTags: ["study", "instrumental"] },
  { id: "demo-18", name: "Blue Hour Traffic", artistNames: ["Passenger Valley"], energy: 0.58, valence: 0.42, tempo: 108, genres: ["synthwave", "indie"], contextTags: ["night drive", "nostalgic"] },
  { id: "demo-19", name: "Open Window Season", artistNames: ["Field Manual"], energy: 0.47, valence: 0.74, tempo: 98, genres: ["folk", "indie"], contextTags: ["spring", "calm"] },
  { id: "demo-20", name: "Streetlamp Echo", artistNames: ["Mirror District"], energy: 0.55, valence: 0.38, tempo: 104, genres: ["trip-hop", "downtempo"], contextTags: ["late night", "rain"] },
  { id: "demo-21", name: "Magnetic Dawn", artistNames: ["Solar Quiet"], energy: 0.71, valence: 0.72, tempo: 122, genres: ["electronic", "dance"], contextTags: ["happy", "morning"] },
  { id: "demo-22", name: "Borrowed Summer", artistNames: ["Tender Islands"], energy: 0.49, valence: 0.66, tempo: 100, genres: ["soul", "indie pop"], contextTags: ["romantic", "sunset"] },
  { id: "demo-23", name: "Last Train Tender", artistNames: ["June Museum"], energy: 0.37, valence: 0.33, tempo: 82, genres: ["indie", "folk"], contextTags: ["nostalgic", "late night"] },
  { id: "demo-24", name: "Signal Fire Run", artistNames: ["Castline"], energy: 0.84, valence: 0.59, tempo: 130, genres: ["rock", "electronic"], contextTags: ["workout", "aggressive"] },
  { id: "demo-25", name: "Quiet Shapes", artistNames: ["Quiet Harbor"], energy: 0.27, valence: 0.48, tempo: 76, genres: ["ambient", "lofi"], contextTags: ["focus", "study"] },
  { id: "demo-26", name: "Heatwave Cinema", artistNames: ["Golden Youth"], energy: 0.66, valence: 0.79, tempo: 118, genres: ["pop", "funk"], contextTags: ["summer", "happy"] },
  { id: "demo-27", name: "Hollow Gold", artistNames: ["Iron Bloom"], energy: 0.63, valence: 0.27, tempo: 112, genres: ["alt rock", "indie"], contextTags: ["sad", "aggressive"] },
  { id: "demo-28", name: "Drift Formula", artistNames: ["Signal Parks"], energy: 0.59, valence: 0.51, tempo: 106, genres: ["electronic", "synthwave"], contextTags: ["night drive", "focus"] }
];

// ===== Core Game Types =====

export interface TrackInfo {
  id: string;
  name: string;
  artists: string[]; // primary + featured
  primaryArtist: string;
  previewUrl: string | null;
  popularity: number;
  decade: Decade;
  genre: Genre;
  albumArt?: string;
}

export type Decade = '80s' | '90s' | '2000s' | '2010s' | '2020s';
export type Genre = 'Rock' | 'Pop' | 'Hip-Hop' | 'R&B' | 'Country' | 'EDM' | 'Alternative' | 'Latin' | 'Metal' | 'Soul';

export interface Category {
  decade: Decade;
  genre: Genre;
  label: string; // e.g. "90s Rock"
}

export interface Clue {
  track: TrackInfo;
  value: number; // 200, 400, 600, 800, 1000
  revealed: boolean;
}

export interface BoardColumn {
  category: Category;
  clues: Clue[]; // 5 clues ordered by value
}

export type Board = BoardColumn[]; // 6 columns

export interface Player {
  name: string;
  score: number;
}

export interface GradeResult {
  songMatch: boolean;
  artistMatch: boolean;
  songConfidence: number;
  artistConfidence: number;
  pointsAwarded: number;
  baseValue: number;
  canonicalSong: string;
  canonicalArtist: string;
}

export interface GameState {
  phase: 'setup' | 'board' | 'clue' | 'result' | 'gameover';
  board: Board;
  players: Player[];
  currentPlayerIndex: number;
  activeClue: { col: number; row: number } | null;
  cluesRemaining: number;
}

// Spotify API types
export interface SpotifyToken {
  access_token: string;
  expires_at: number;
}

export interface SpotifyTrack {
  id: string;
  name: string;
  artists: { name: string }[];
  preview_url: string | null;
  popularity: number;
  album: {
    images: { url: string; width: number }[];
  };
}

/**
 * BOARD GENERATION
 * 
 * Picks 6 random decade+genre categories, assigns 5 songs per category
 * sorted by difficulty (approximated by inverse Spotify popularity).
 */

import type { Board, BoardColumn, Category, Clue, Decade, Genre, TrackInfo } from './types';

// All allowed category combos (1980s and newer)
const ALL_CATEGORIES: Category[] = [];

const DECADES: Decade[] = ['80s', '90s', '2000s', '2010s', '2020s'];
const GENRES: Genre[] = ['Rock', 'Pop', 'Hip-Hop', 'R&B', 'Country', 'EDM', 'Alternative', 'Latin', 'Metal', 'Soul'];

for (const decade of DECADES) {
  for (const genre of GENRES) {
    ALL_CATEGORIES.push({ decade, genre, label: `${decade} ${genre}` });
  }
}

const VALUES = [200, 400, 600, 800, 1000];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Given a pool of TrackInfo objects (already fetched from Spotify, with preview_url),
 * generate a randomized 6×5 Jeopardy board.
 * 
 * Strategy:
 * 1. Group tracks by "decade|genre"
 * 2. Filter to groups with >= 5 tracks
 * 3. Shuffle and pick 6 categories
 * 4. For each, sort by popularity ascending (harder = less popular) and pick 5
 * 5. Assign $200–$1000 values
 */
export function generateBoard(trackPool: TrackInfo[]): Board | null {
  // Group by decade|genre
  const groups = new Map<string, TrackInfo[]>();
  for (const t of trackPool) {
    const key = `${t.decade}|${t.genre}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(t);
  }

  // Filter to groups with enough tracks
  const viableKeys = Array.from(groups.entries())
    .filter(([, tracks]) => tracks.length >= 5)
    .map(([key]) => key);

  if (viableKeys.length < 6) {
    console.warn(`Only ${viableKeys.length} viable categories (need 6). Available:`, viableKeys);
    // If we don't have 6 full categories, try to fill with what we can
    if (viableKeys.length < 1) return null;
  }

  const selectedKeys = shuffle(viableKeys).slice(0, 6);
  
  // If we still don't have 6, pad with partial categories
  if (selectedKeys.length < 6) {
    const partialKeys = Array.from(groups.entries())
      .filter(([key, tracks]) => tracks.length >= 3 && !selectedKeys.includes(key))
      .map(([key]) => key);
    selectedKeys.push(...shuffle(partialKeys).slice(0, 6 - selectedKeys.length));
  }

  const usedTrackIds = new Set<string>();
  const board: Board = [];

  for (const key of selectedKeys) {
    const [decade, genre] = key.split('|') as [Decade, Genre];
    const category: Category = { decade, genre, label: `${decade} ${genre}` };
    
    let tracks = groups.get(key) || [];
    // Remove duplicates already used
    tracks = tracks.filter(t => !usedTrackIds.has(t.id));
    // Sort by popularity ascending (least popular = hardest = highest value)
    tracks.sort((a, b) => b.popularity - a.popularity); // most popular first = easiest first

    const selected = tracks.slice(0, 5);
    selected.forEach(t => usedTrackIds.add(t.id));

    const clues: Clue[] = selected.map((track, i) => ({
      track,
      value: VALUES[i] || VALUES[VALUES.length - 1],
      revealed: false,
    }));

    // Pad if we don't have 5
    while (clues.length < 5) {
      clues.push({
        track: clues[clues.length - 1]?.track || selected[0],
        value: VALUES[clues.length] || 1000,
        revealed: true, // mark as already revealed (unusable)
      });
    }

    board.push({ category, clues });
  }

  // Pad board to 6 columns if needed
  while (board.length < 6) {
    board.push({
      category: { decade: '90s', genre: 'Pop', label: 'Bonus' },
      clues: VALUES.map(v => ({
        track: board[0].clues[0].track,
        value: v,
        revealed: true,
      })),
    });
  }

  return board;
}

/**
 * Count remaining (unrevealed) clues on a board.
 */
export function countRemaining(board: Board): number {
  return board.reduce(
    (sum, col) => sum + col.clues.filter(c => !c.revealed).length,
    0
  );
}

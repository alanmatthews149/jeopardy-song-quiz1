/**
 * LENIENT ANSWER GRADING
 * 
 * Evaluates a user's free-text answer against the canonical song title + artist(s).
 * Returns independent song-match and artist-match booleans plus confidence scores.
 */

import type { GradeResult, TrackInfo } from './types';

// ──────────────────────────────────────────
// 1. Levenshtein distance (no external dep)
// ──────────────────────────────────────────
export function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

// Similarity ratio 0..1
export function similarity(a: string, b: string): number {
  if (a === b) return 1;
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - levenshtein(a, b) / maxLen;
}

// ──────────────────────────────────────────
// 2. Text normalization
// ──────────────────────────────────────────
const STOPWORDS = new Set(['the', 'a', 'an', 'by', 'of', 'and', 'in', 'to', 'for', 'is', 'on', 'at', 'it', 'my', 'i']);

const FEAT_PATTERNS = /\b(feat\.?|featuring|ft\.?|with)\b/gi;
const REMIX_PATTERNS = /\b(remix|edit|version|mix|radio edit|live|acoustic|remaster(ed)?|deluxe|bonus track|original)\b/gi;
const PAREN_CONTENT = /[\(\[\{][^\)\]\}]*[\)\]\}]/g;

export function normalize(text: string): string {
  let s = text.toLowerCase().trim();
  // Remove content in parentheses/brackets (often contains feat/remix info)
  s = s.replace(PAREN_CONTENT, ' ');
  // Remove feat patterns
  s = s.replace(FEAT_PATTERNS, ' ');
  // Remove remix/version tokens
  s = s.replace(REMIX_PATTERNS, ' ');
  // Remove punctuation except apostrophes in contractions
  s = s.replace(/[^\w\s']/g, ' ');
  // Collapse whitespace
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

export function removeStopwords(text: string): string {
  return text
    .split(' ')
    .filter(w => !STOPWORDS.has(w))
    .join(' ');
}

export function normalizeForMatch(text: string): string {
  return removeStopwords(normalize(text));
}

// ──────────────────────────────────────────
// 3. Split user answer into possible parts
// ──────────────────────────────────────────

/**
 * The user might type:
 *   "song by artist"
 *   "artist song"
 *   "song artist"
 *   "artist - song"
 *   just "song" or just "artist"
 * 
 * We try multiple split strategies and pick the best match.
 */
function splitCandidates(raw: string): { part1: string; part2: string }[] {
  const splits: { part1: string; part2: string }[] = [];
  
  // Split on " by "
  const byIdx = raw.toLowerCase().indexOf(' by ');
  if (byIdx > 0) {
    splits.push({ part1: raw.slice(0, byIdx), part2: raw.slice(byIdx + 4) });
  }

  // Split on " - "
  const dashIdx = raw.indexOf(' - ');
  if (dashIdx > 0) {
    splits.push({ part1: raw.slice(0, dashIdx), part2: raw.slice(dashIdx + 3) });
  }

  // Split on " – " (em dash)
  const emIdx = raw.indexOf(' – ');
  if (emIdx > 0) {
    splits.push({ part1: raw.slice(0, emIdx), part2: raw.slice(emIdx + 3) });
  }

  // Try splitting at rough halfway points (if no explicit delimiters)
  const words = raw.split(/\s+/);
  if (words.length >= 2) {
    for (let i = 1; i < words.length; i++) {
      splits.push({
        part1: words.slice(0, i).join(' '),
        part2: words.slice(i).join(' '),
      });
    }
  }

  return splits;
}

// ──────────────────────────────────────────
// 4. Match evaluation
// ──────────────────────────────────────────

const SONG_THRESHOLD = 0.60;
const ARTIST_THRESHOLD = 0.60;

function matchSong(candidate: string, track: TrackInfo): number {
  const normCandidate = normalizeForMatch(candidate);
  const normTitle = normalizeForMatch(track.name);
  if (!normCandidate || !normTitle) return 0;
  
  // Direct similarity
  const directSim = similarity(normCandidate, normTitle);
  
  // Also check if candidate contains or is contained in title
  const containsBonus = normTitle.includes(normCandidate) || normCandidate.includes(normTitle) ? 0.15 : 0;
  
  return Math.min(1, directSim + containsBonus);
}

function matchArtist(candidate: string, track: TrackInfo): number {
  const normCandidate = normalizeForMatch(candidate);
  if (!normCandidate) return 0;

  let bestScore = 0;

  // Check against all artists (primary + featured)
  for (const artist of track.artists) {
    const normArtist = normalizeForMatch(artist);
    if (!normArtist) continue;

    const directSim = similarity(normCandidate, normArtist);
    const containsBonus = normArtist.includes(normCandidate) || normCandidate.includes(normArtist) ? 0.15 : 0;
    bestScore = Math.max(bestScore, Math.min(1, directSim + containsBonus));
  }

  return bestScore;
}

// ──────────────────────────────────────────
// 5. Main grading function
// ──────────────────────────────────────────

export function gradeAnswer(userAnswer: string, track: TrackInfo, clueValue: number): GradeResult {
  const raw = userAnswer.trim();
  
  if (!raw) {
    return {
      songMatch: false,
      artistMatch: false,
      songConfidence: 0,
      artistConfidence: 0,
      pointsAwarded: 0,
      baseValue: clueValue,
      canonicalSong: track.name,
      canonicalArtist: track.primaryArtist,
    };
  }

  // Strategy: try the full answer as both song and artist,
  // then try all split combinations where one part is song and other is artist.
  
  let bestSongScore = matchSong(raw, track);
  let bestArtistScore = matchArtist(raw, track);

  const splits = splitCandidates(raw);
  for (const { part1, part2 } of splits) {
    // part1 = song, part2 = artist
    const s1 = matchSong(part1, track);
    const a1 = matchArtist(part2, track);
    if (s1 + a1 > bestSongScore + bestArtistScore) {
      bestSongScore = s1;
      bestArtistScore = a1;
    }
    // part1 = artist, part2 = song
    const s2 = matchSong(part2, track);
    const a2 = matchArtist(part1, track);
    if (s2 + a2 > bestSongScore + bestArtistScore) {
      bestSongScore = s2;
      bestArtistScore = a2;
    }
  }

  const songMatch = bestSongScore >= SONG_THRESHOLD;
  const artistMatch = bestArtistScore >= ARTIST_THRESHOLD;

  let pointsAwarded = 0;
  if (songMatch && artistMatch) {
    pointsAwarded = clueValue * 2; // DOUBLE for both
  } else if (songMatch || artistMatch) {
    pointsAwarded = clueValue; // BASE for one
  }

  return {
    songMatch,
    artistMatch,
    songConfidence: Math.round(bestSongScore * 100) / 100,
    artistConfidence: Math.round(bestArtistScore * 100) / 100,
    pointsAwarded,
    baseValue: clueValue,
    canonicalSong: track.name,
    canonicalArtist: track.primaryArtist,
  };
}

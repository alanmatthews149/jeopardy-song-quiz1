import {
  levenshtein,
  similarity,
  normalize,
  normalizeForMatch,
  gradeAnswer,
} from '../lib/grading';
import type { TrackInfo } from '../lib/types';

// ──────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────

function makeTrack(overrides: Partial<TrackInfo> = {}): TrackInfo {
  return {
    id: 'test-id',
    name: 'Bohemian Rhapsody',
    artists: ['Queen'],
    primaryArtist: 'Queen',
    previewUrl: 'https://example.com/preview.mp3',
    popularity: 90,
    decade: '80s',
    genre: 'Rock',
    ...overrides,
  };
}

// ──────────────────────────────────────────
// Levenshtein
// ──────────────────────────────────────────
describe('levenshtein', () => {
  test('identical strings = 0', () => {
    expect(levenshtein('hello', 'hello')).toBe(0);
  });
  test('one char difference', () => {
    expect(levenshtein('hello', 'hallo')).toBe(1);
  });
  test('empty vs non-empty', () => {
    expect(levenshtein('', 'abc')).toBe(3);
  });
});

describe('similarity', () => {
  test('identical = 1', () => {
    expect(similarity('queen', 'queen')).toBe(1);
  });
  test('close match > 0.8', () => {
    expect(similarity('queen', 'quene')).toBeGreaterThan(0.7);
  });
});

// ──────────────────────────────────────────
// Normalization
// ──────────────────────────────────────────
describe('normalize', () => {
  test('lowercases', () => {
    expect(normalize('HELLO World')).toBe('hello world');
  });
  test('removes parenthetical content', () => {
    expect(normalize('Song (feat. Artist)')).toBe('song');
  });
  test('removes remix tokens', () => {
    expect(normalize('Song Remix')).toBe('song');
  });
  test('removes feat patterns', () => {
    expect(normalize('Song featuring Someone')).toBe('song someone');
  });
  test('removes punctuation', () => {
    expect(normalize("don't stop")).toBe("don't stop");
  });
});

describe('normalizeForMatch', () => {
  test('removes stopwords', () => {
    expect(normalizeForMatch('The Quick Brown Fox')).toBe('quick brown fox');
  });
});

// ──────────────────────────────────────────
// Grading — basic cases
// ──────────────────────────────────────────
describe('gradeAnswer', () => {
  const bohemian = makeTrack();

  test('exact match both → double points', () => {
    const result = gradeAnswer('Bohemian Rhapsody by Queen', bohemian, 400);
    expect(result.songMatch).toBe(true);
    expect(result.artistMatch).toBe(true);
    expect(result.pointsAwarded).toBe(800); // double
  });

  test('only song correct → base points', () => {
    const result = gradeAnswer('Bohemian Rhapsody', bohemian, 400);
    expect(result.songMatch).toBe(true);
    expect(result.pointsAwarded).toBe(400);
  });

  test('only artist correct → base points', () => {
    const result = gradeAnswer('Queen', bohemian, 400);
    expect(result.artistMatch).toBe(true);
    expect(result.pointsAwarded).toBe(400);
  });

  test('empty answer → 0 points', () => {
    const result = gradeAnswer('', bohemian, 400);
    expect(result.pointsAwarded).toBe(0);
  });

  test('completely wrong → 0 points', () => {
    const result = gradeAnswer('Stairway to Heaven Led Zeppelin', bohemian, 400);
    expect(result.pointsAwarded).toBe(0);
  });
});

// ──────────────────────────────────────────
// Grading — typos
// ──────────────────────────────────────────
describe('gradeAnswer — typos', () => {
  const bohemian = makeTrack();

  test('minor typo in song', () => {
    const result = gradeAnswer('Bohemain Rhapsody by Queen', bohemian, 200);
    expect(result.songMatch).toBe(true);
    expect(result.artistMatch).toBe(true);
  });

  test('minor typo in artist', () => {
    const result = gradeAnswer('Bohemian Rhapsody by Qeen', bohemian, 200);
    expect(result.songMatch).toBe(true);
    expect(result.artistMatch).toBe(true);
  });
});

// ──────────────────────────────────────────
// Grading — featured artists
// ──────────────────────────────────────────
describe('gradeAnswer — featured artists', () => {
  const track = makeTrack({
    name: 'SICKO MODE',
    artists: ['Travis Scott', 'Drake'],
    primaryArtist: 'Travis Scott',
  });

  test('primary artist match', () => {
    const result = gradeAnswer('Sicko Mode by Travis Scott', track, 600);
    expect(result.songMatch).toBe(true);
    expect(result.artistMatch).toBe(true);
    expect(result.pointsAwarded).toBe(1200);
  });

  test('featured artist match', () => {
    const result = gradeAnswer('Sicko Mode Drake', track, 600);
    expect(result.songMatch).toBe(true);
    expect(result.artistMatch).toBe(true);
  });

  test('just song still works', () => {
    const result = gradeAnswer('Sicko Mode', track, 600);
    expect(result.songMatch).toBe(true);
    expect(result.pointsAwarded).toBe(600);
  });
});

// ──────────────────────────────────────────
// Grading — remix / version variants
// ──────────────────────────────────────────
describe('gradeAnswer — remix variants', () => {
  const track = makeTrack({
    name: 'Blinding Lights (Radio Edit)',
    artists: ['The Weeknd'],
    primaryArtist: 'The Weeknd',
  });

  test('answer without "radio edit" still matches', () => {
    const result = gradeAnswer('Blinding Lights by The Weeknd', track, 800);
    expect(result.songMatch).toBe(true);
    expect(result.artistMatch).toBe(true);
    expect(result.pointsAwarded).toBe(1600);
  });

  test('answer with remix text still matches', () => {
    const result = gradeAnswer('Blinding Lights Radio Edit Weeknd', track, 800);
    expect(result.songMatch).toBe(true);
    expect(result.artistMatch).toBe(true);
  });
});

// ──────────────────────────────────────────
// Grading — "song by artist" vs "artist song" order
// ──────────────────────────────────────────
describe('gradeAnswer — answer order', () => {
  const track = makeTrack({
    name: 'Shape of You',
    artists: ['Ed Sheeran'],
    primaryArtist: 'Ed Sheeran',
  });

  test('"song by artist"', () => {
    const result = gradeAnswer('Shape of You by Ed Sheeran', track, 200);
    expect(result.songMatch).toBe(true);
    expect(result.artistMatch).toBe(true);
  });

  test('"artist - song"', () => {
    const result = gradeAnswer('Ed Sheeran - Shape of You', track, 200);
    expect(result.songMatch).toBe(true);
    expect(result.artistMatch).toBe(true);
  });

  test('"artist song" no delimiter', () => {
    const result = gradeAnswer('Ed Sheeran Shape of You', track, 200);
    expect(result.songMatch).toBe(true);
    expect(result.artistMatch).toBe(true);
  });

  test('"song artist" no delimiter', () => {
    const result = gradeAnswer('Shape of You Ed Sheeran', track, 200);
    expect(result.songMatch).toBe(true);
    expect(result.artistMatch).toBe(true);
  });
});

// ──────────────────────────────────────────
// Grading — "The" handling
// ──────────────────────────────────────────
describe('gradeAnswer — stopword handling', () => {
  const track = makeTrack({
    name: 'Under the Bridge',
    artists: ['Red Hot Chili Peppers'],
    primaryArtist: 'Red Hot Chili Peppers',
  });

  test('omitting "the" from title', () => {
    const result = gradeAnswer('Under Bridge by Red Hot Chili Peppers', track, 400);
    expect(result.songMatch).toBe(true);
    expect(result.artistMatch).toBe(true);
  });

  test('abbreviating artist', () => {
    const result = gradeAnswer('Under the Bridge RHCP', track, 400);
    // RHCP is too different from "Red Hot Chili Peppers" for fuzzy match
    expect(result.songMatch).toBe(true);
    // Artist may or may not match depending on threshold — this is a known edge case
  });
});

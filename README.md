# Song Quiz — Jeopardy Edition

A Jeopardy-style music trivia game that plays Spotify preview clips and lets players identify songs and artists. Built for pass-and-play multiplayer on iPhone Safari.

## Architecture

```
iPhone Safari
  └── Next.js React Client (app/page.tsx)
        ├── Setup Screen → player count + names
        ├── Board Screen → 6x5 Jeopardy grid
        ├── Clue Screen  → audio playback + 10s timer + answer input
        ├── Result Screen → grading feedback + score
        └── Game Over    → final standings
              │
              ▼  fetch()
        Next.js API Routes (server-side)
          /api/spotify-token  → Client Credentials OAuth
          /api/search-tracks  → Batch fetch track metadata
              │
              ▼
        Spotify Web API
          GET /v1/tracks?ids=... (preview_url + metadata)

Core Libraries:
  lib/grading.ts  — Levenshtein fuzzy matching + lenient answer grading
  lib/board.ts    — Random board generation from enriched track pool
  lib/types.ts    — All TypeScript interfaces
  data/seedPool.ts — ~150 curated Spotify track IDs by decade/genre/difficulty
```

## Quick Start

### 1. Prerequisites
- Node.js 18+
- A Spotify Developer account (free) — https://developer.spotify.com/dashboard

### 2. Install

```bash
cd song-quiz
npm install
```

### 3. Configure Spotify

```bash
cp .env.example .env.local
```

Open `.env.local` and replace the placeholders:

```
SPOTIFY_CLIENT_ID=paste_your_client_id
SPOTIFY_CLIENT_SECRET=paste_your_client_secret
```

How to get these:
1. Go to https://developer.spotify.com/dashboard
2. Create App (any name, any description)
3. Set Redirect URI to http://localhost:3000
4. Check "Web API" under APIs
5. Copy Client ID and Client Secret

### 4. Run

```bash
npm run dev
```

Open http://localhost:3000 in Safari.

For iPhone testing on the same Wi-Fi: find your local IP (`ipconfig getifaddr en0` on Mac) and open `http://YOUR_IP:3000`.

### 5. Run Tests

```bash
npm test
```

## Where to Paste Spotify Keys

**One place only**: `.env.local` in the project root. Copy from `.env.example`:

```
SPOTIFY_CLIENT_ID=your_id_here
SPOTIFY_CLIENT_SECRET=your_secret_here
```

The server-side API route at `/api/spotify-token` reads these and handles the OAuth Client Credentials flow. Your secret never reaches the browser.

## How Randomization Works

1. At game start, ALL seed track IDs are sent to `/api/search-tracks`
2. Spotify returns metadata; tracks without `preview_url` are filtered out
3. Remaining tracks are grouped by `decade|genre`
4. Groups with 5+ tracks become viable categories
5. 6 categories are randomly selected
6. Within each category, tracks are sorted by Spotify `popularity` (most popular = easiest = $200)
7. Top 5 are assigned to $200/$400/$600/$800/$1000
8. No track appears twice on the board

Each new game produces a completely different board.

## How to Expand the Song Pool

Edit `data/seedPool.ts`. Add entries like:

```typescript
{ spotifyId: '4uLU6hMCjMI75M1A2tKUQC', decade: '2010s', genre: 'Pop', difficulty: 2 },
```

**Finding a Spotify Track ID**: right-click a song in Spotify, Share, Copy Song Link. The ID is the last path segment in the URL.

Aim for 8-12 tracks per decade/genre combo. The app filters to those with working preview URLs.

## Spotify Preview Limitations

The `preview_url` field is inconsistent — many tracks return `null`, especially newer releases or certain labels.

**Current behavior:**
- Tracks without `preview_url` are silently skipped during board generation
- The loading screen reports how many tracks had working previews
- Error is shown if fewer than 30 tracks have previews
- Audio plays for 10 seconds (timer-based cutoff of the 30s preview)

**Mitigations:**
- The seed pool deliberately includes older, popular tracks which have better preview coverage
- Adding more tracks to the seed pool improves resilience
- The app degrades gracefully — it builds the best board it can from available previews

## Grading System

**Normalization pipeline:**
- Lowercase, trim, remove parenthetical content
- Strip "feat/featuring/ft/with" and "remix/edit/version/live/acoustic/remastered"
- Remove punctuation (keep apostrophes), collapse whitespace, remove stopwords

**Matching:**
- Levenshtein similarity with 60% threshold
- Tries every possible split of the answer (by/dash/word-boundary) as song+artist or artist+song
- Checks against all artists (primary + featured)
- Picks the best interpretation

**Scoring:**
- Song OR artist correct = base points ($200-$1000)
- Song AND artist correct = DOUBLE points ($400-$2000)
- Neither = $0

## iOS Safari Notes

- Audio requires user gesture: the "Play Clip" button satisfies this requirement
- Dictation: standard input field — tap the mic on the iPhone keyboard
- Safe areas: CSS handles notch/home indicator via `env(safe-area-inset-*)`
- No Web Speech API, no localStorage, no PWA requirements

## File Tree

```
song-quiz/
├── app/
│   ├── api/
│   │   ├── spotify-token/route.ts    # Server-side OAuth
│   │   └── search-tracks/route.ts    # Batch track fetcher
│   ├── globals.css                   # Jeopardy-themed styles
│   ├── layout.tsx                    # Root layout + viewport
│   └── page.tsx                      # Game engine (all screens)
├── data/
│   └── seedPool.ts                   # Curated track IDs
├── lib/
│   ├── board.ts                      # Board generation
│   ├── grading.ts                    # Fuzzy matching + scoring
│   └── types.ts                      # TypeScript types
├── __tests__/
│   └── grading.test.ts               # Unit tests
├── .env.example                      # Spotify key template
├── package.json
├── tsconfig.json
└── README.md
```

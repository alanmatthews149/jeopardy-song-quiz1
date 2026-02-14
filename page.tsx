'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import seedPool from '@/data/seedPool';
import { generateBoard, countRemaining } from '@/lib/board';
import { gradeAnswer } from '@/lib/grading';
import type { Board, Player, TrackInfo, GradeResult, Decade, Genre } from '@/lib/types';

// ──────────────────────────────────────────
// Audio manager (handles iOS Safari autoplay)
// ──────────────────────────────────────────
function useAudioManager() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const play = useCallback((url: string, durationMs = 10000) => {
    stop();
    const audio = new Audio(url);
    audio.volume = 1;
    audioRef.current = audio;
    
    const playPromise = audio.play();
    if (playPromise) {
      playPromise.catch(() => {
        // iOS Safari blocked autoplay — user needs to tap Play
        console.warn('Autoplay blocked — user gesture required');
      });
    }

    // Stop after duration
    timerRef.current = setTimeout(() => {
      audio.pause();
      audio.currentTime = 0;
    }, durationMs);
  }, []);

  const stop = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => () => stop(), [stop]);

  return { play, stop };
}

// ──────────────────────────────────────────
// Timer hook
// ──────────────────────────────────────────
function useCountdown(seconds: number, onComplete: () => void) {
  const [remaining, setRemaining] = useState(seconds);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const start = useCallback(() => {
    setRemaining(seconds);
    setRunning(true);
  }, [seconds]);

  const cancel = useCallback(() => {
    setRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setRemaining(prev => {
        if (prev <= 0.1) {
          clearInterval(intervalRef.current!);
          setRunning(false);
          // Use setTimeout to avoid state update during render
          setTimeout(() => onCompleteRef.current(), 0);
          return 0;
        }
        return Math.max(0, prev - 0.1);
      });
    }, 100);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  return { remaining, running, start, cancel };
}

// ──────────────────────────────────────────
// MAIN GAME COMPONENT
// ──────────────────────────────────────────
type Phase = 'setup' | 'loading' | 'board' | 'clue-ready' | 'clue-playing' | 'result' | 'gameover';

export default function SongQuizPage() {
  // ── Game state ──
  const [phase, setPhase] = useState<Phase>('setup');
  const [board, setBoard] = useState<Board>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayerIdx, setCurrentPlayerIdx] = useState(0);
  const [activeClue, setActiveClue] = useState<{ col: number; row: number } | null>(null);
  const [gradeResult, setGradeResult] = useState<GradeResult | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [trackPool, setTrackPool] = useState<TrackInfo[]>([]);
  const [loadingMsg, setLoadingMsg] = useState('Tuning instruments...');
  const [errorMsg, setErrorMsg] = useState('');

  // ── Setup state ──
  const [playerCount, setPlayerCount] = useState(2);
  const [playerNames, setPlayerNames] = useState<string[]>(['', '', '', '', '', '']);

  // ── Audio + Timer ──
  const audio = useAudioManager();
  const timer = useCountdown(10, () => handleSubmitAnswer());

  const answerInputRef = useRef<HTMLInputElement>(null);
  const hasSubmittedRef = useRef(false);

  // ──────────────────────────────────────────
  // SETUP → LOAD TRACKS → BUILD BOARD
  // ──────────────────────────────────────────
  const startGame = useCallback(async () => {
    setPhase('loading');
    setLoadingMsg('Connecting to Spotify...');
    setErrorMsg('');

    try {
      // Collect all seed track IDs
      const ids = seedPool.map(s => s.spotifyId);

      setLoadingMsg('Fetching track previews...');
      const res = await fetch('/api/search-tracks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackIds: ids }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to fetch tracks');
      }

      const data = await res.json();
      console.log(`Fetched ${data.totalFetched} tracks, ${data.withPreview} have previews`);

      if (data.withPreview < 30) {
        throw new Error(`Only ${data.withPreview} tracks have preview URLs. Need at least 30 for a good game.`);
      }

      // Merge Spotify data with seed metadata (decade/genre)
      const seedMap = new Map(seedPool.map(s => [s.spotifyId, s]));
      const enriched: TrackInfo[] = data.tracks.map((t: any) => {
        const seed = seedMap.get(t.id);
        return {
          ...t,
          decade: seed?.decade || '2010s',
          genre: seed?.genre || 'Pop',
        } as TrackInfo;
      });

      setTrackPool(enriched);
      setLoadingMsg('Building the board...');

      const newBoard = generateBoard(enriched);
      if (!newBoard) throw new Error('Could not generate a valid board. Try expanding the seed pool.');

      // Initialize players
      const gamePlayers: Player[] = [];
      for (let i = 0; i < playerCount; i++) {
        gamePlayers.push({
          name: playerNames[i]?.trim() || `Player ${i + 1}`,
          score: 0,
        });
      }

      setBoard(newBoard);
      setPlayers(gamePlayers);
      setCurrentPlayerIdx(0);
      setPhase('board');
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message);
      setPhase('setup');
    }
  }, [playerCount, playerNames]);

  // ──────────────────────────────────────────
  // TILE TAP → CLUE READY
  // ──────────────────────────────────────────
  const selectClue = useCallback((col: number, row: number) => {
    setActiveClue({ col, row });
    setAnswerText('');
    setGradeResult(null);
    hasSubmittedRef.current = false;
    setPhase('clue-ready');
  }, []);

  // ──────────────────────────────────────────
  // PLAY CLIP (user gesture → audio starts)
  // ──────────────────────────────────────────
  const playClip = useCallback(() => {
    if (!activeClue) return;
    const clue = board[activeClue.col].clues[activeClue.row];
    if (!clue.track.previewUrl) return;

    audio.play(clue.track.previewUrl, 10000);
    timer.start();
    setPhase('clue-playing');

    // Focus the answer input after a beat (let keyboard come up)
    setTimeout(() => answerInputRef.current?.focus(), 300);
  }, [activeClue, board, audio, timer]);

  // ──────────────────────────────────────────
  // SUBMIT / GRADE ANSWER
  // ──────────────────────────────────────────
  const handleSubmitAnswer = useCallback(() => {
    if (hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;

    audio.stop();
    timer.cancel();

    if (!activeClue) return;
    const clue = board[activeClue.col].clues[activeClue.row];
    const result = gradeAnswer(answerText, clue.track, clue.value);
    setGradeResult(result);

    // Update player score
    setPlayers(prev => {
      const updated = [...prev];
      updated[currentPlayerIdx] = {
        ...updated[currentPlayerIdx],
        score: updated[currentPlayerIdx].score + result.pointsAwarded,
      };
      return updated;
    });

    // Mark clue as revealed
    setBoard(prev => {
      const updated = prev.map((col, ci) => ({
        ...col,
        clues: col.clues.map((c, ri) =>
          ci === activeClue.col && ri === activeClue.row ? { ...c, revealed: true } : c
        ),
      }));
      return updated;
    });

    setPhase('result');
  }, [activeClue, answerText, board, currentPlayerIdx, audio, timer]);

  // ──────────────────────────────────────────
  // NEXT TURN
  // ──────────────────────────────────────────
  const nextTurn = useCallback(() => {
    const remaining = countRemaining(board);
    if (remaining <= 0) {
      setPhase('gameover');
      return;
    }
    setCurrentPlayerIdx(prev => (prev + 1) % players.length);
    setActiveClue(null);
    setGradeResult(null);
    setPhase('board');
  }, [board, players.length]);

  // ──────────────────────────────────────────
  // NEW GAME
  // ──────────────────────────────────────────
  const resetGame = useCallback(() => {
    audio.stop();
    timer.cancel();
    setPhase('setup');
    setBoard([]);
    setPlayers([]);
    setActiveClue(null);
    setGradeResult(null);
    setTrackPool([]);
  }, [audio, timer]);

  // ──────────────────────────────────────────
  // RENDER
  // ──────────────────────────────────────────

  // ── SETUP SCREEN ──
  if (phase === 'setup') {
    return (
      <div className="screen">
        <div className="setup-card animate-slide-up">
          <div className="setup-title">SONG QUIZ</div>
          <div className="setup-subtitle">Jeopardy Edition</div>

          {errorMsg && (
            <div style={{
              background: 'rgba(231, 76, 60, 0.15)',
              border: '1px solid var(--red)',
              borderRadius: 10,
              padding: '12px 16px',
              marginBottom: 16,
              fontFamily: 'Outfit, sans-serif',
              fontSize: 14,
              color: '#ff8a80',
              lineHeight: 1.4,
            }}>
              {errorMsg}
            </div>
          )}

          <label className="setup-label">Players</label>
          <div className="player-count-row">
            {[2, 3, 4, 5, 6].map(n => (
              <button
                key={n}
                className={`count-btn ${playerCount === n ? 'selected' : ''}`}
                onClick={() => setPlayerCount(n)}
              >
                {n}
              </button>
            ))}
          </div>

          <label className="setup-label">Names (optional)</label>
          <div className="name-inputs">
            {Array.from({ length: playerCount }).map((_, i) => (
              <input
                key={i}
                className="input"
                placeholder={`Player ${i + 1}`}
                value={playerNames[i] || ''}
                onChange={e => {
                  const names = [...playerNames];
                  names[i] = e.target.value;
                  setPlayerNames(names);
                }}
                maxLength={16}
              />
            ))}
          </div>

          <button className="btn btn-gold" style={{ width: '100%' }} onClick={startGame}>
            NEW GAME
          </button>
        </div>
      </div>
    );
  }

  // ── LOADING SCREEN ──
  if (phase === 'loading') {
    return (
      <div className="screen">
        <div className="loading-dots" style={{ marginBottom: 16 }}>
          <span>♪</span> <span>♫</span> <span>♪</span>
        </div>
        <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 16, color: 'var(--text-secondary)' }}>
          {loadingMsg}
        </div>
      </div>
    );
  }

  // ── BOARD SCREEN ──
  if (phase === 'board') {
    const remaining = countRemaining(board);
    return (
      <div className="screen" style={{ justifyContent: 'flex-start', paddingTop: 12 }}>
        {/* Scoreboard */}
        <div className="scoreboard">
          {players.map((p, i) => (
            <div key={i} className={`player-chip ${i === currentPlayerIdx ? 'active' : ''}`}>
              {p.name}: ${p.score.toLocaleString()}
            </div>
          ))}
        </div>

        <div style={{
          fontFamily: 'Outfit, sans-serif',
          fontSize: 13,
          color: 'var(--text-secondary)',
          marginBottom: 8,
          textAlign: 'center',
        }}>
          {players[currentPlayerIdx]?.name}&apos;s turn • {remaining} clue{remaining !== 1 ? 's' : ''} left
        </div>

        {/* Board */}
        <div className="board-container">
          <div className="board-grid">
            {/* Headers */}
            {board.map((col, ci) => (
              <div key={`h-${ci}`} className="board-header">
                {col.category.label}
              </div>
            ))}
            {/* Cells — iterate by row then column */}
            {[0, 1, 2, 3, 4].map(row =>
              board.map((col, ci) => {
                const clue = col.clues[row];
                return (
                  <button
                    key={`${ci}-${row}`}
                    className={`board-cell ${clue.revealed ? 'revealed' : ''}`}
                    onClick={() => !clue.revealed && selectClue(ci, row)}
                    disabled={clue.revealed}
                    aria-label={clue.revealed ? 'Already played' : `${col.category.label} for $${clue.value}`}
                  >
                    {clue.revealed ? '' : `$${clue.value}`}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── CLUE READY (waiting for user to tap Play) ──
  if (phase === 'clue-ready' && activeClue) {
    const clue = board[activeClue.col].clues[activeClue.row];
    return (
      <div className="clue-overlay animate-fade-in" role="dialog" aria-label="Song clue">
        <div className="clue-category">{board[activeClue.col].category.label}</div>
        <div className="clue-value">${clue.value}</div>

        <button className="play-btn" onClick={playClip} aria-label="Play clip">
          <svg viewBox="0 0 24 24"><polygon points="5,3 19,12 5,21" /></svg>
        </button>

        <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 15, color: 'var(--text-secondary)', textAlign: 'center' }}>
          Tap to play the clip.<br />You&apos;ll have 10 seconds to answer.
        </div>
      </div>
    );
  }

  // ── CLUE PLAYING (audio + timer + answer input) ──
  if (phase === 'clue-playing' && activeClue) {
    const clue = board[activeClue.col].clues[activeClue.row];
    const pct = timer.remaining / 10;
    const circumference = 2 * Math.PI * 34;
    const dashOffset = circumference * (1 - pct);
    const urgent = timer.remaining <= 3;

    return (
      <div className="clue-overlay animate-fade-in" role="dialog" aria-label="Answer the song">
        <div className="clue-category">{board[activeClue.col].category.label} — ${clue.value}</div>

        {/* Timer ring */}
        <div className="timer-ring">
          <svg viewBox="0 0 76 76">
            <circle className="bg" cx="38" cy="38" r="34" />
            <circle
              className={`progress ${urgent ? 'urgent' : ''}`}
              cx="38" cy="38" r="34"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <div className={`timer-text ${urgent ? 'urgent' : ''}`}>
            {Math.ceil(timer.remaining)}
          </div>
        </div>

        {/* Answer input */}
        <div className="answer-area">
          <input
            ref={answerInputRef}
            className="input"
            placeholder='e.g. "Bohemian Rhapsody by Queen"'
            value={answerText}
            onChange={e => setAnswerText(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleSubmitAnswer(); }}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
          />
          <div className="answer-hint">
            🎤 Tap the mic on your keyboard to use dictation
          </div>
          <div className="submit-row">
            <button className="btn btn-gold" onClick={handleSubmitAnswer}>
              SUBMIT
            </button>
            <button className="btn btn-ghost" onClick={() => { setAnswerText(''); handleSubmitAnswer(); }}>
              SKIP
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── RESULT SCREEN ──
  if (phase === 'result' && activeClue && gradeResult) {
    const clue = board[activeClue.col].clues[activeClue.row];
    const track = clue.track;

    return (
      <div className="clue-overlay animate-fade-in">
        <div className="result-card animate-slide-up">
          {/* Album art */}
          {track.albumArt && (
            <img src={track.albumArt} alt="Album art" className="album-art" style={{ marginBottom: 16 }} />
          )}

          {/* Canonical answer */}
          <div style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 22, color: 'white', marginBottom: 2 }}>
            {track.name}
          </div>
          <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 15, color: 'var(--text-secondary)', marginBottom: 16 }}>
            {track.artists.join(', ')}
          </div>

          {/* Match results */}
          <div className="result-match">
            <div className={`result-icon ${gradeResult.songMatch ? 'correct' : 'wrong'}`}>
              {gradeResult.songMatch ? '✓' : '✗'}
            </div>
            <span>Song {gradeResult.songMatch ? 'Correct' : 'Incorrect'}</span>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              ({Math.round(gradeResult.songConfidence * 100)}%)
            </span>
          </div>
          <div className="result-match">
            <div className={`result-icon ${gradeResult.artistMatch ? 'correct' : 'wrong'}`}>
              {gradeResult.artistMatch ? '✓' : '✗'}
            </div>
            <span>Artist {gradeResult.artistMatch ? 'Correct' : 'Incorrect'}</span>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              ({Math.round(gradeResult.artistConfidence * 100)}%)
            </span>
          </div>

          {/* Points */}
          <div className={`points-awarded ${gradeResult.pointsAwarded === 0 ? 'points-zero' : ''}`}>
            {gradeResult.pointsAwarded > 0 ? `+$${gradeResult.pointsAwarded.toLocaleString()}` : '$0'}
          </div>
          {gradeResult.songMatch && gradeResult.artistMatch && (
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 13, color: 'var(--gold)', marginBottom: 12 }}>
              DOUBLE POINTS! Both correct!
            </div>
          )}

          <button className="btn btn-gold" style={{ width: '100%', marginTop: 8 }} onClick={nextTurn}>
            {countRemaining(board) <= 0 ? 'SEE RESULTS' : 'NEXT TURN'}
          </button>
        </div>
      </div>
    );
  }

  // ── GAME OVER SCREEN ──
  if (phase === 'gameover') {
    const sorted = [...players].sort((a, b) => b.score - a.score);
    const winner = sorted[0];

    return (
      <div className="screen">
        <div className="animate-slide-up" style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 14, color: 'var(--text-secondary)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Winner
          </div>
          <div className="winner-name">{winner.name}</div>
          <div style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 32, color: 'var(--gold)', marginBottom: 24 }}>
            ${winner.score.toLocaleString()}
          </div>

          <div className="final-scores">
            {sorted.map((p, i) => (
              <div key={i} className="score-row">
                <span style={{ fontWeight: i === 0 ? 700 : 400 }}>
                  {i === 0 ? '🏆 ' : ''}{p.name}
                </span>
                <span style={{ color: 'var(--gold)', fontWeight: 600 }}>
                  ${p.score.toLocaleString()}
                </span>
              </div>
            ))}
          </div>

          <button className="btn btn-gold" style={{ width: '100%', maxWidth: 320, marginTop: 24 }} onClick={resetGame}>
            PLAY AGAIN
          </button>
        </div>
      </div>
    );
  }

  // Fallback
  return (
    <div className="screen">
      <div style={{ fontFamily: 'Outfit, sans-serif', color: 'var(--text-secondary)' }}>
        Something went wrong. <button className="btn btn-ghost" onClick={resetGame}>Restart</button>
      </div>
    </div>
  );
}

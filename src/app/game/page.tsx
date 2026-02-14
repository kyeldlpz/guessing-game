'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import HangmanCanvas from '@/components/HangmanCanvas';
import Keyboard from '@/components/Keyboard';
import WordDisplay from '@/components/WordDisplay';
import DifficultySelect from '@/components/DifficultySelect';
import { GameState } from '@/types';
import { Difficulty } from '@/lib/words';
import { arcadeSounds } from '@/lib/sounds';

export default function GamePage() {
  const router = useRouter();
  const [gameId, setGameId] = useState<string | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('medium');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/session');
      const data = await res.json();
      
      if (!data.success) {
        router.push('/login');
        return;
      }
      setIsAuthenticated(true);
    } catch {
      router.push('/login');
    }
  };

  const startGame = async () => {
    setLoading(true);
    setMessage('');
    arcadeSounds.playStart();

    try {
      const res = await fetch('/api/game/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ difficulty: selectedDifficulty }),
      });

      const data = await res.json();

      if (!data.success) {
        setMessage(data.error || 'Failed to start game');
        arcadeSounds.playWrong();
        return;
      }

      setGameId(data.data.gameId);
      setGameState(data.data.gameState);
    } catch {
      setMessage('Failed to start game. Please try again.');
      arcadeSounds.playWrong();
    } finally {
      setLoading(false);
    }
  };

  const makeGuess = useCallback(async (letter: string) => {
    if (!gameId || !gameState || gameState.status !== 'playing') return;

    try {
      const res = await fetch('/api/game/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId, letter }),
      });

      const data = await res.json();

      if (!data.success) {
        setMessage(data.error || 'Failed to make guess');
        return;
      }

      // Play sound based on result
      if (data.data.isCorrect) {
        arcadeSounds.playCorrect();
      } else {
        arcadeSounds.playWrong();
      }

      setGameState(data.data.gameState);
      setMessage(data.message || '');
    } catch {
      setMessage('Failed to make guess. Please try again.');
    }
  }, [gameId, gameState]);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (gameState?.status === 'playing' && /^[a-zA-Z]$/.test(e.key)) {
        makeGuess(e.key.toLowerCase());
      }
    };

    window.addEventListener('keypress', handleKeyPress);
    return () => window.removeEventListener('keypress', handleKeyPress);
  }, [gameState, makeGuess]);

  const resetGame = () => {
    arcadeSounds.playClick();
    setGameId(null);
    setGameState(null);
    setMessage('');
  };

  const continueToNextRound = async () => {
    if (!gameId) return;
    
    setLoading(true);
    arcadeSounds.playWin();

    try {
      const res = await fetch('/api/game/continue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId }),
      });

      const data = await res.json();

      if (!data.success) {
        setMessage(data.error || 'Failed to continue');
        return;
      }

      setGameState(data.data.gameState);
      setMessage(data.message || '');
      arcadeSounds.playStart();
    } catch {
      setMessage('Failed to continue. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated === null) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-80px)]">
        <div className="font-pixel text-xl neon-text-blue animate-blink">LOADING...</div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-80px)] p-4 flex flex-col max-w-6xl mx-auto">
      {/* Header - Always Visible */}
      <div className="flex justify-between items-center arcade-panel p-3 rounded-xl mb-4">
        <div className="text-center">
          <p className="font-pixel text-[10px] text-gray-500">ROUND</p>
          <p className="font-pixel text-xl text-neon-yellow" style={{ textShadow: '0 0 10px #ffff00' }}>
            {gameState?.round || 1}
          </p>
        </div>
        <div className="text-center">
          <p className="font-pixel text-lg sm:text-2xl neon-text-pink animate-neon-pulse">
            HANGMAN ARCADE
          </p>
          <p className="font-pixel text-[10px] text-neon-blue uppercase">
            {gameState?.difficulty || selectedDifficulty} MODE
          </p>
        </div>
        <div className="text-center">
          <p className="font-pixel text-[10px] text-gray-500">SCORE</p>
          <p className="font-pixel text-xl text-neon-green" style={{ textShadow: '0 0 10px #39ff14' }}>
            {gameState ? (gameState.totalScore || 0) + (gameState.status === 'won' ? gameState.score : 0) : 0}
          </p>
        </div>
      </div>

      {!gameState ? (
        // Game Setup - Compact
        <div className="flex-1 flex items-center justify-center">
          <div className="arcade-panel p-6 rounded-2xl animate-pixel-pop text-center">
            <h2 className="font-pixel text-sm text-neon-blue mb-4">
              SELECT DIFFICULTY
            </h2>
            
            <DifficultySelect
              selected={selectedDifficulty}
              onChange={setSelectedDifficulty}
            />

            <button
              onClick={startGame}
              disabled={loading}
              className="mt-6 arcade-btn px-8 py-4 rounded-xl font-pixel text-sm text-neon-green hover:text-white disabled:opacity-50 disabled:cursor-not-allowed neon-border-green"
              style={{ textShadow: '0 0 15px #39ff14' }}
            >
              {loading ? '◐ LOADING...' : '▶ START GAME'}
            </button>

            <p className="font-pixel text-[10px] text-neon-yellow mt-3 animate-blink">
              PRESS START TO BEGIN
            </p>

            {message && (
              <div className="mt-2 text-red-400 font-arcade text-sm">{message}</div>
            )}
          </div>
        </div>
      ) : (
        // Active Game - Single Page Layout
        <div className="flex-1 flex flex-col gap-3 animate-pixel-pop overflow-hidden">
          {/* Main Game Area - Grid Layout */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-3 min-h-0">
            {/* Left Column - Hangman */}
            <div className="arcade-panel p-4 rounded-xl flex flex-col items-center justify-center">
              <HangmanCanvas
                attemptsLeft={gameState.attemptsLeft}
                maxAttempts={gameState.maxAttempts}
              />
              <div className="mt-2 text-center">
                <span className="font-pixel text-sm text-gray-500">TRIES: </span>
                <span className="font-pixel text-sm text-neon-yellow">{gameState.attemptsLeft}/{gameState.maxAttempts}</span>
              </div>
            </div>

            {/* Right Column - Word, Hint, Status */}
            <div className="arcade-panel p-4 rounded-xl flex flex-col justify-center">
              {/* Word Display */}
              <WordDisplay
                maskedWord={gameState.maskedWord}
                status={gameState.status}
              />
              
              {/* Hint Display */}
              {gameState.hint && (
                <div className="mt-4 pt-3 border-t border-gray-700">
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-neon-yellow animate-blink">💡</span>
                    <span className="font-pixel text-[10px] text-gray-500">HINT:</span>
                  </div>
                  <p className="font-arcade text-center text-neon-blue mt-1 text-sm" style={{ textShadow: '0 0 10px #00ffff' }}>
                    &quot;{gameState.hint}&quot;
                  </p>
                </div>
              )}

              {/* Win/Lose Status Overlay */}
              {gameState.status === 'won' && (
                <div className="mt-4 pt-3 border-t border-gray-700 text-center">
                  <p className="font-pixel text-sm text-neon-green animate-neon-pulse" style={{ textShadow: '0 0 15px #39ff14' }}>
                    ★ WORD COMPLETE! +{gameState.score} PTS ★
                  </p>
                  <button
                    onClick={continueToNextRound}
                    disabled={loading}
                    className="mt-3 arcade-btn px-6 py-3 rounded-lg font-pixel text-sm text-neon-green hover:text-white neon-border-green animate-neon-pulse disabled:opacity-50"
                  >
                    {loading ? '◐ LOADING...' : '▶ NEXT WORD'}
                  </button>
                </div>
              )}

              {gameState.status === 'lost' && (
                <div className="mt-4 pt-3 border-t border-gray-700 text-center">
                  <p className="font-pixel text-lg text-red-500 animate-blink">GAME OVER</p>
                  <p className="font-pixel text-[10px] text-gray-400 mt-1">
                    Word: <span className="text-neon-pink">{gameState.word.toUpperCase()}</span>
                  </p>
                  <p className="font-pixel text-xs text-gray-500 mt-2">FINAL: <span className="text-neon-yellow">{gameState.totalScore || 0}</span> PTS</p>
                  <button
                    onClick={resetGame}
                    className="mt-3 arcade-btn px-6 py-3 rounded-lg font-pixel text-sm text-neon-pink hover:text-white neon-border-pink animate-neon-pulse"
                  >
                    ↺ PLAY AGAIN
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Keyboard - Bottom */}
          {gameState.status === 'playing' && (
            <div className="arcade-panel p-3 rounded-xl">
              <Keyboard
                guessedLetters={gameState.guessedLetters}
                word={gameState.word || ''}
                onGuess={makeGuess}
                disabled={gameState.status !== 'playing'}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

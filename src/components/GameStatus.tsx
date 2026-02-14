'use client';

import { GameState } from '@/types';
import { useEffect } from 'react';
import { arcadeSounds } from '@/lib/sounds';

interface GameStatusProps {
  gameState: GameState;
  message?: string;
}

export default function GameStatus({ gameState, message }: GameStatusProps) {
  const { status, attemptsLeft, maxAttempts, score, difficulty, word } = gameState;

  useEffect(() => {
    if (status === 'won') {
      arcadeSounds.playWin();
    } else if (status === 'lost') {
      arcadeSounds.playLose();
    }
  }, [status]);

  const getDifficultyStyle = () => {
    switch (difficulty) {
      case 'easy': return 'text-neon-green border-neon-green shadow-neon-green';
      case 'medium': return 'text-neon-yellow border-neon-yellow shadow-neon-yellow';
      case 'hard': return 'text-neon-pink border-neon-pink shadow-neon-pink';
      default: return 'text-neon-blue border-neon-blue';
    }
  };

  return (
    <div className="space-y-4">
      {/* Status Bar */}
      <div className="flex flex-wrap justify-center gap-4">
        <div className={`px-4 py-2 rounded-lg font-pixel text-xs border-2 uppercase ${getDifficultyStyle()}`}
          style={{ textShadow: '0 0 10px currentColor' }}
        >
          {difficulty}
        </div>
        <div className="score-display font-pixel text-xs">
          TRIES: {attemptsLeft}/{maxAttempts}
        </div>
        {score > 0 && (
          <div className="px-4 py-2 rounded-lg font-pixel text-xs text-neon-yellow border-2 border-neon-yellow animate-neon-pulse">
            SCORE: {score}
          </div>
        )}
      </div>

      {/* Game End Messages */}
      {status === 'won' && (
        <div className="text-center p-8 arcade-panel rounded-xl relative overflow-hidden">
          <div className="win-overlay absolute inset-0" />
          <div className="relative z-10">
            <h2 className="font-pixel text-2xl sm:text-3xl neon-text-green mb-4 animate-neon-pulse">
              YOU WIN!
            </h2>
            <p className="font-arcade text-2xl text-neon-blue mb-2">
              THE WORD WAS: <span className="neon-text-pink uppercase">{word}</span>
            </p>
            <div className="score-display inline-block mt-4 animate-win-flash">
              <span className="font-pixel text-xl">+{score} PTS</span>
            </div>
          </div>
        </div>
      )}

      {status === 'lost' && (
        <div className="text-center p-8 arcade-panel rounded-xl relative overflow-hidden animate-lose-shake">
          <div className="lose-overlay absolute inset-0" />
          <div className="relative z-10">
            <h2 className="font-pixel text-2xl sm:text-3xl text-red-500 mb-4"
              style={{ textShadow: '0 0 10px #ff0040, 0 0 20px #ff0040' }}
            >
              GAME OVER
            </h2>
            <p className="font-arcade text-2xl text-gray-400 mb-2">
              THE WORD WAS: <span className="text-neon-pink uppercase">{word}</span>
            </p>
            <p className="font-pixel text-sm text-gray-500 mt-4">
              INSERT COIN TO CONTINUE
            </p>
          </div>
        </div>
      )}

      {/* Feedback Message */}
      {message && status === 'playing' && (
        <div className={`text-center p-4 rounded-lg font-pixel text-sm transition-all animate-pixel-pop ${
          message.includes('Great') || message.includes('Correct')
            ? 'text-neon-green neon-border-green'
            : 'text-red-400 border-2 border-red-500/50'
        }`}
        style={{
          textShadow: message.includes('Great') || message.includes('Correct')
            ? '0 0 10px #39ff14'
            : '0 0 10px #ff0040',
        }}
        >
          {message.includes('Great') ? '✓ CORRECT!' : '✗ WRONG!'}
        </div>
      )}
    </div>
  );
}

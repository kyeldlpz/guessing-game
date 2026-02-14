'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { arcadeSounds } from '@/lib/sounds';

interface GameHistory {
  id: string;
  word: string;
  difficulty: string;
  status: 'won' | 'lost';
  score: number;
  attemptsUsed: number;
  maxAttempts: number;
  completedAt: string;
}

export default function HistoryPage() {
  const router = useRouter();
  const [history, setHistory] = useState<GameHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/game/history');
      const data = await res.json();

      if (!data.success) {
        if (res.status === 401) {
          router.push('/login');
          return;
        }
        setError(data.error || 'Failed to load history');
        return;
      }

      setHistory(data.data);
    } catch {
      setError('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDifficultyStyle = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-900/50 text-neon-green border border-neon-green';
      case 'medium':
        return 'bg-yellow-900/50 text-neon-yellow border border-neon-yellow';
      case 'hard':
        return 'bg-red-900/50 text-red-400 border border-red-400';
      default:
        return 'bg-gray-900/50 text-gray-400 border border-gray-600';
    }
  };

  // Calculate stats
  const stats = {
    totalGames: history.length,
    gamesWon: history.filter((g) => g.status === 'won').length,
    totalScore: history.reduce((sum, g) => sum + g.score, 0),
    bestScore: Math.max(...history.map((g) => g.score), 0),
  };

  return (
    <div className="py-8 px-4 max-w-5xl mx-auto">
      <h1 className="font-pixel text-2xl sm:text-3xl text-center neon-text-blue mb-2 animate-neon-pulse">
        GAME HISTORY
      </h1>
      <p className="text-center font-arcade text-gray-500 mb-8">
        ◄ YOUR RECENT BATTLES ►
      </p>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="font-pixel text-xl neon-text-blue animate-blink">LOADING...</div>
        </div>
      ) : error ? (
        <div className="text-center py-12 arcade-panel rounded-xl">
          <div className="text-red-400 font-arcade mb-4">{error}</div>
          <button
            onClick={() => { arcadeSounds.playClick(); fetchHistory(); }}
            className="arcade-btn px-6 py-3 rounded-lg font-pixel text-neon-blue neon-border-blue"
          >
            ↺ RETRY
          </button>
        </div>
      ) : history.length === 0 ? (
        <div className="text-center py-12 arcade-panel rounded-2xl animate-pixel-pop">
          <div className="text-6xl mb-4">📜</div>
          <h2 className="font-pixel text-xl neon-text-pink mb-2">NO GAMES YET!</h2>
          <p className="font-arcade text-gray-500 mb-6">START PLAYING TO SEE YOUR HISTORY</p>
          <button
            onClick={() => { arcadeSounds.playStart(); router.push('/game'); }}
            className="arcade-btn px-8 py-4 rounded-lg font-pixel text-neon-green neon-border-green animate-neon-pulse"
          >
            ▶ PLAY NOW
          </button>
        </div>
      ) : (
        <>
          {/* Stats Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="arcade-panel p-4 rounded-xl text-center animate-pixel-pop" style={{ animationDelay: '0ms' }}>
              <div className="font-pixel text-2xl neon-text-blue" style={{ textShadow: '0 0 15px #00d4ff' }}>
                {stats.totalGames}
              </div>
              <div className="font-arcade text-xs text-gray-500 mt-1">GAMES PLAYED</div>
            </div>
            <div className="arcade-panel p-4 rounded-xl text-center animate-pixel-pop" style={{ animationDelay: '100ms' }}>
              <div className="font-pixel text-2xl neon-text-green" style={{ textShadow: '0 0 15px #39ff14' }}>
                {stats.gamesWon}
              </div>
              <div className="font-arcade text-xs text-gray-500 mt-1">GAMES WON</div>
            </div>
            <div className="arcade-panel p-4 rounded-xl text-center animate-pixel-pop" style={{ animationDelay: '200ms' }}>
              <div className="font-pixel text-2xl neon-text-yellow" style={{ textShadow: '0 0 15px #ffff00' }}>
                {stats.totalScore}
              </div>
              <div className="font-arcade text-xs text-gray-500 mt-1">TOTAL SCORE</div>
            </div>
            <div className="arcade-panel p-4 rounded-xl text-center animate-pixel-pop" style={{ animationDelay: '300ms' }}>
              <div className="font-pixel text-2xl neon-text-pink" style={{ textShadow: '0 0 15px #ff00ff' }}>
                {stats.bestScore}
              </div>
              <div className="font-arcade text-xs text-gray-500 mt-1">BEST SCORE</div>
            </div>
          </div>

          {/* Game List */}
          <div className="arcade-panel rounded-2xl overflow-hidden">
            <div className="divide-y divide-gray-800">
              {history.map((game, index) => (
                <div
                  key={game.id}
                  className="p-4 hover:bg-purple-900/20 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-3xl">
                      {game.status === 'won' ? '🏆' : '💀'}
                    </div>
                    <div>
                      <div className={`font-pixel text-lg tracking-wider ${
                        game.status === 'won' ? 'neon-text-green' : 'text-red-400'
                      }`}>
                        {game.word.toUpperCase()}
                      </div>
                      <div className="font-arcade text-xs text-gray-600 mt-1">
                        {formatDate(game.completedAt)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`px-3 py-1 rounded font-pixel text-xs uppercase ${getDifficultyStyle(game.difficulty)}`}>
                      {game.difficulty}
                    </span>
                    <span className="font-arcade text-xs text-gray-500">
                      ♥ {game.maxAttempts - game.attemptsUsed}/{game.maxAttempts}
                    </span>
                    <span className={`px-3 py-1 rounded font-pixel text-sm ${
                      game.status === 'won'
                        ? 'bg-green-900/50 text-neon-green border border-neon-green'
                        : 'bg-red-900/50 text-red-400 border border-red-400'
                    }`}>
                      {game.status === 'won' ? `+${game.score}` : '0'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Arcade decoration */}
          <div className="text-center mt-8">
            <p className="font-pixel text-xs text-gray-600 animate-blink">
              ★ KEEP PLAYING TO BUILD YOUR LEGACY ★
            </p>
          </div>
        </>
      )}
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { arcadeSounds } from '@/lib/sounds';

interface LeaderboardEntry {
  rank: number;
  username: string;
  totalScore: number;
  gamesPlayed: number;
  gamesWon: number;
  winRate: number;
  bestScore: number;
}

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch('/api/leaderboard');
      const data = await res.json();

      if (!data.success) {
        setError(data.error || 'Failed to load leaderboard');
        return;
      }

      setLeaderboard(data.data);
      if (data.data.length > 0) {
        arcadeSounds.playWin();
      }
    } catch {
      setError('Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return 'neon-border-yellow bg-yellow-500/10';
      case 2:
        return 'border-gray-400 bg-gray-400/10';
      case 3:
        return 'neon-border-pink bg-orange-500/10';
      default:
        return 'border-gray-700 bg-black/20';
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return '👑';
      case 2:
        return '⚔️';
      case 3:
        return '🛡️';
      default:
        return `#${rank}`;
    }
  };

  const getRankTextStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return 'neon-text-yellow';
      case 2:
        return 'text-gray-300';
      case 3:
        return 'neon-text-pink';
      default:
        return 'text-gray-400';
    }
  };

  return (
    <div className="py-8 px-4 max-w-5xl mx-auto">
      <h1 className="font-pixel text-2xl sm:text-3xl text-center neon-text-yellow mb-2 animate-neon-pulse">
        HIGH SCORES
      </h1>
      <p className="text-center font-arcade text-gray-500 mb-8">
        ★ TOP PLAYERS RANKED BY TOTAL SCORE ★
      </p>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="font-pixel text-xl neon-text-blue animate-blink">LOADING...</div>
        </div>
      ) : error ? (
        <div className="text-center py-12 arcade-panel rounded-xl">
          <div className="text-red-400 font-arcade mb-4">{error}</div>
          <button
            onClick={() => { arcadeSounds.playClick(); fetchLeaderboard(); }}
            className="arcade-btn px-6 py-3 rounded-lg font-pixel text-neon-blue neon-border-blue"
          >
            ↺ RETRY
          </button>
        </div>
      ) : leaderboard.length === 0 ? (
        <div className="text-center py-12 arcade-panel rounded-2xl animate-pixel-pop">
          <div className="text-6xl mb-4">🕹️</div>
          <h2 className="font-pixel text-xl neon-text-pink mb-2">NO SCORES YET!</h2>
          <p className="font-arcade text-gray-500">BE THE FIRST TO ENTER YOUR NAME!</p>
          <p className="font-pixel text-xs text-neon-green mt-4 animate-blink">INSERT COIN TO START</p>
        </div>
      ) : (
        <div className="arcade-panel rounded-2xl overflow-hidden animate-pixel-pop">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-purple-900/50 border-b-2 border-neon-pink">
                <tr>
                  <th className="px-6 py-4 text-left font-pixel text-xs text-neon-pink">RANK</th>
                  <th className="px-6 py-4 text-left font-pixel text-xs text-neon-pink">PLAYER</th>
                  <th className="px-6 py-4 text-right font-pixel text-xs text-neon-pink">SCORE</th>
                  <th className="px-6 py-4 text-right font-pixel text-xs text-neon-pink">GAMES</th>
                  <th className="px-6 py-4 text-right font-pixel text-xs text-neon-pink">WINS</th>
                  <th className="px-6 py-4 text-right font-pixel text-xs text-neon-pink">WIN%</th>
                  <th className="px-6 py-4 text-right font-pixel text-xs text-neon-pink">BEST</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((entry, index) => (
                  <tr
                    key={entry.rank}
                    className={`border-b border-gray-800 transition-all hover:bg-purple-900/30 ${getRankStyle(entry.rank)}`}
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <td className="px-6 py-4">
                      <span className={`font-pixel text-lg ${getRankTextStyle(entry.rank)}`}>
                        {getRankIcon(entry.rank)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-arcade text-lg ${getRankTextStyle(entry.rank)}`}>
                        {entry.username.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-pixel text-neon-green" style={{ textShadow: '0 0 10px #39ff14' }}>
                        {entry.totalScore.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-arcade text-gray-400">{entry.gamesPlayed}</td>
                    <td className="px-6 py-4 text-right font-arcade text-gray-400">{entry.gamesWon}</td>
                    <td className="px-6 py-4 text-right">
                      <span className={`px-2 py-1 rounded font-pixel text-xs ${
                        entry.winRate >= 70 ? 'bg-green-900/50 text-neon-green border border-neon-green' :
                        entry.winRate >= 50 ? 'bg-yellow-900/50 text-neon-yellow border border-neon-yellow' :
                        'bg-red-900/50 text-red-400 border border-red-400'
                      }`}>
                        {entry.winRate}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-arcade text-neon-blue">{entry.bestScore}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden divide-y divide-gray-800">
            {leaderboard.map((entry, index) => (
              <div 
                key={entry.rank} 
                className={`p-4 ${getRankStyle(entry.rank)}`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className={`font-pixel text-xl ${getRankTextStyle(entry.rank)}`}>
                      {getRankIcon(entry.rank)}
                    </span>
                    <span className={`font-arcade text-lg ${getRankTextStyle(entry.rank)}`}>
                      {entry.username.toUpperCase()}
                    </span>
                  </div>
                  <span className="font-pixel text-lg text-neon-green" style={{ textShadow: '0 0 10px #39ff14' }}>
                    {entry.totalScore.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between font-arcade text-xs text-gray-500">
                  <span>GAMES: {entry.gamesPlayed}</span>
                  <span>WON: {entry.gamesWon}</span>
                  <span className={entry.winRate >= 50 ? 'text-neon-green' : 'text-red-400'}>
                    {entry.winRate}%
                  </span>
                  <span className="text-neon-blue">BEST: {entry.bestScore}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Arcade decoration */}
      <div className="text-center mt-8">
        <p className="font-pixel text-xs text-gray-600 animate-blink">
          ★ COMPETE FOR THE TOP SPOT ★
        </p>
      </div>
    </div>
  );
}

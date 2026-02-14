'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { arcadeSounds } from '@/lib/sounds';

interface User {
  username: string;
}

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Re-check session when pathname changes
  useEffect(() => {
    checkSession();
  }, [pathname]);

  const checkSession = async () => {
    try {
      const res = await fetch('/api/auth/session');
      const data = await res.json();
      
      if (data.success && data.data) {
        setUser({ username: data.data.username });
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Session check failed:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    arcadeSounds.playClick();
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      router.push('/');
      router.refresh();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleClick = () => {
    arcadeSounds.playClick();
  };

  const toggleSound = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    arcadeSounds.setEnabled(newState);
  };

  return (
    <nav className="bg-arcade-darker border-b-2 border-neon-blue/30 relative z-50">
      {/* Neon light effect at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-neon-blue to-transparent opacity-50" />
      
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" onClick={handleClick} className="flex items-center space-x-3 group">
            <span className="text-3xl animate-float">🎮</span>
            <span className="font-pixel text-sm sm:text-base neon-text-pink group-hover:animate-neon-pulse">
              HANGMAN
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* Sound Toggle - Always visible */}
            <button
              onClick={toggleSound}
              className="text-2xl hover:scale-110 transition-transform"
              title={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
            >
              {soundEnabled ? '🔊' : '🔇'}
            </button>

            {/* Scores - Always visible */}
            <Link
              href="/leaderboard"
              onClick={handleClick}
              className="font-pixel text-[10px] sm:text-xs text-neon-yellow hover:text-neon-green transition-colors"
              style={{ textShadow: '0 0 5px currentColor' }}
            >
              SCORES
            </Link>

            {loading ? (
              <div className="w-16 h-6 bg-arcade-border animate-pulse rounded" />
            ) : user ? (
              // Logged In: PLAY, HISTORY, username, LOGOUT
              <div className="flex items-center space-x-2 sm:space-x-4">
                <Link
                  href="/game"
                  onClick={handleClick}
                  className="arcade-btn px-3 py-2 font-pixel text-[10px] sm:text-xs text-neon-green hover:text-white"
                  style={{ textShadow: '0 0 5px #39ff14' }}
                >
                  PLAY
                </Link>
                <Link
                  href="/history"
                  onClick={handleClick}
                  className="font-pixel text-[10px] sm:text-xs text-neon-blue hover:text-neon-pink transition-colors"
                  style={{ textShadow: '0 0 5px currentColor' }}
                >
                  HISTORY
                </Link>
                <span className="font-arcade text-sm text-neon-purple">
                  {user.username}
                </span>
                <button
                  onClick={handleLogout}
                  className="font-pixel text-[10px] sm:text-xs text-gray-500 hover:text-red-400 transition-colors"
                >
                  LOGOUT
                </button>
              </div>
            ) : (
              // Logged Out: LOGIN, JOIN
              <div className="flex items-center space-x-2 sm:space-x-3">
                <Link
                  href="/login"
                  onClick={handleClick}
                  className="font-pixel text-[10px] sm:text-xs text-neon-blue hover:text-neon-pink transition-colors"
                  style={{ textShadow: '0 0 5px currentColor' }}
                >
                  LOGIN
                </Link>
                <Link
                  href="/signup"
                  onClick={handleClick}
                  className="arcade-btn px-3 py-2 font-pixel text-[10px] sm:text-xs text-neon-pink animate-neon-pulse"
                >
                  JOIN
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

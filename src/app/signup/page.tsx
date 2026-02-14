'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { arcadeSounds } from '@/lib/sounds';

export default function SignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    arcadeSounds.playClick();

    if (formData.username.length < 3) {
      setError('USERNAME MUST BE 3+ CHARACTERS');
      arcadeSounds.playWrong();
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('PASSWORDS DO NOT MATCH');
      arcadeSounds.playWrong();
      return;
    }

    if (formData.password.length < 6) {
      setError('PASSWORD MUST BE 6+ CHARACTERS');
      arcadeSounds.playWrong();
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username,
          password: formData.password,
        }),
      });

      const data = await res.json();

      if (!data.success) {
        setError(data.error || 'Signup failed');
        arcadeSounds.playWrong();
        return;
      }

      arcadeSounds.playWin();
      router.push('/game');
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
      arcadeSounds.playWrong();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center py-12 px-4">
      <div className="arcade-panel p-8 rounded-2xl w-full max-w-md relative overflow-hidden">
        {/* Decorative corners */}
        <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-neon-pink" />
        <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-neon-pink" />
        <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-neon-pink" />
        <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-neon-pink" />

        <h1 className="font-pixel text-xl text-center neon-text-green mb-2">NEW PLAYER</h1>
        <p className="font-arcade text-lg text-gray-500 text-center mb-8">CREATE YOUR ACCOUNT</p>

        {error && (
          <div className="bg-red-900/30 border border-red-500 text-red-400 p-4 rounded-lg mb-6 text-center font-arcade animate-shake">
            ⚠ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="username" className="block font-pixel text-xs text-neon-yellow mb-2">
              PLAYER NAME
            </label>
            <input
              id="username"
              type="text"
              required
              minLength={3}
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className="w-full px-4 py-3 rounded-lg"
              placeholder="PLAYER_ONE"
            />
          </div>

          <div>
            <label htmlFor="password" className="block font-pixel text-xs text-neon-yellow mb-2">
              PASSWORD
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 rounded-lg"
              placeholder="MIN 6 CHARACTERS"
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block font-pixel text-xs text-neon-yellow mb-2">
              CONFIRM PASSWORD
            </label>
            <input
              id="confirmPassword"
              type="password"
              required
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              className="w-full px-4 py-3 rounded-lg"
              placeholder="REPEAT PASSWORD"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full arcade-btn py-4 rounded-lg font-pixel text-sm text-neon-pink hover:text-white disabled:opacity-50 disabled:cursor-not-allowed neon-border-pink animate-neon-pulse"
            style={{ textShadow: '0 0 10px #ff00ff' }}
          >
            {loading ? '◐ CREATING...' : '★ JOIN ARCADE'}
          </button>
        </form>

        <p className="mt-8 text-center font-arcade text-lg text-gray-500">
          ALREADY A PLAYER?{' '}
          <Link href="/login" className="text-neon-blue hover:text-neon-green transition-colors">
            LOGIN HERE
          </Link>
        </p>
      </div>
    </div>
  );
}

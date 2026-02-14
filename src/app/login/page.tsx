'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { arcadeSounds } from '@/lib/sounds';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    arcadeSounds.playClick();

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!data.success) {
        setError(data.error || 'Login failed');
        arcadeSounds.playWrong();
        return;
      }

      arcadeSounds.playStart();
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
        <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-neon-blue" />
        <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-neon-blue" />
        <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-neon-blue" />
        <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-neon-blue" />

        <h1 className="font-pixel text-xl text-center neon-text-pink mb-2">PLAYER LOGIN</h1>
        <p className="font-arcade text-lg text-gray-500 text-center mb-8">ENTER YOUR CREDENTIALS</p>

        {error && (
          <div className="bg-red-900/30 border border-red-500 text-red-400 p-4 rounded-lg mb-6 text-center font-arcade animate-shake">
            ⚠ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="username" className="block font-pixel text-xs text-neon-blue mb-2">
              USERNAME
            </label>
            <input
              id="username"
              type="text"
              required
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className="w-full px-4 py-3 rounded-lg"
              placeholder="Enter username"
            />
          </div>

          <div>
            <label htmlFor="password" className="block font-pixel text-xs text-neon-blue mb-2">
              PASSWORD
            </label>
            <input
              id="password"
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 rounded-lg"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full arcade-btn py-4 rounded-lg font-pixel text-sm text-neon-green hover:text-white disabled:opacity-50 disabled:cursor-not-allowed neon-border-green"
            style={{ textShadow: '0 0 10px #39ff14' }}
          >
            {loading ? '◐ LOADING...' : '▶ ENTER GAME'}
          </button>
        </form>

        <p className="mt-8 text-center font-arcade text-lg text-gray-500">
          NEW PLAYER?{' '}
          <Link href="/signup" className="text-neon-pink hover:text-neon-yellow transition-colors">
            CREATE ACCOUNT
          </Link>
        </p>
      </div>
    </div>
  );
}

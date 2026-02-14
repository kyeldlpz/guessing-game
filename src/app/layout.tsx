import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'HANGMAN ARCADE - Retro Word Game',
  description: 'Play the classic Hangman game with retro arcade vibes! Guess words, earn points, and compete on the leaderboard!',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-arcade">
        {/* Starfield Background */}
        <div className="starfield" />
        
        <Navbar />
        <main className="min-h-[calc(100vh-64px)] relative z-10">
          {children}
        </main>
        <footer className="bg-arcade-darker border-t-2 border-neon-blue/20 py-6 text-center relative z-10">
          <p className="font-pixel text-xs text-gray-600">
            &copy; 2026 HANGMAN ARCADE
          </p>
          <p className="font-arcade text-sm text-neon-blue/50 mt-2">
            BUILT WITH NEXT.JS & MONGODB
          </p>
        </footer>
      </body>
    </html>
  );
}

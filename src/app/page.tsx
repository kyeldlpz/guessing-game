import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      {/* Hero Section */}
      <div className="text-center max-w-4xl mx-auto mb-16">
        {/* Arcade Title */}
        <div className="mb-8 relative">
          <h1 className="font-pixel text-3xl sm:text-5xl md:text-6xl neon-text-pink animate-neon-pulse mb-4">
            HANGMAN
          </h1>
          <h2 className="font-pixel text-xl sm:text-2xl md:text-3xl neon-text-blue">
            ARCADE
          </h2>
          {/* Decorative elements */}
          <div className="absolute -top-4 -left-4 text-4xl animate-float">⭐</div>
          <div className="absolute -top-4 -right-4 text-4xl animate-float" style={{ animationDelay: '0.5s' }}>⭐</div>
        </div>

        <p className="font-arcade text-xl sm:text-2xl text-gray-400 mb-8 max-w-2xl mx-auto">
          TEST YOUR VOCABULARY IN THIS CLASSIC WORD GUESSING GAME. 
          CHOOSE YOUR DIFFICULTY AND CLIMB THE LEADERBOARD!
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/signup"
            className="arcade-btn px-8 py-4 text-lg font-pixel text-neon-green hover:text-white neon-border-green rounded-xl animate-neon-pulse"
            style={{ textShadow: '0 0 10px #39ff14' }}
          >
            ▶ START GAME
          </Link>
          <Link
            href="/leaderboard"
            className="arcade-btn px-8 py-4 text-lg font-pixel text-neon-yellow hover:text-white rounded-xl"
            style={{ textShadow: '0 0 10px #ffff00' }}
          >
            🏆 HIGH SCORES
          </Link>
        </div>

        {/* Insert Coin Animation */}
        <p className="font-pixel text-sm text-neon-blue mt-8 animate-blink">
          INSERT COIN TO PLAY
        </p>
      </div>

      {/* Features Section */}
      <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-16">
        <div className="arcade-panel p-6 rounded-xl text-center hover:scale-105 transition-transform">
          <div className="text-5xl mb-4 animate-float">🎮</div>
          <h3 className="font-pixel text-sm text-neon-pink mb-2">3 DIFFICULTY</h3>
          <p className="font-arcade text-lg text-gray-400">
            EASY, MEDIUM, OR HARD. HIGHER DIFFICULTY = MORE POINTS!
          </p>
        </div>

        <div className="arcade-panel p-6 rounded-xl text-center hover:scale-105 transition-transform">
          <div className="text-5xl mb-4 animate-float" style={{ animationDelay: '0.3s' }}>🏆</div>
          <h3 className="font-pixel text-sm text-neon-yellow mb-2">LEADERBOARD</h3>
          <p className="font-arcade text-lg text-gray-400">
            COMPETE WITH PLAYERS WORLDWIDE FOR THE TOP SCORE!
          </p>
        </div>

        <div className="arcade-panel p-6 rounded-xl text-center hover:scale-105 transition-transform">
          <div className="text-5xl mb-4 animate-float" style={{ animationDelay: '0.6s' }}>📊</div>
          <h3 className="font-pixel text-sm text-neon-green mb-2">TRACK STATS</h3>
          <p className="font-arcade text-lg text-gray-400">
            VIEW YOUR GAME HISTORY, WIN RATE & BEST SCORES!
          </p>
        </div>
      </div>

      {/* How to Play */}
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="font-pixel text-xl neon-text-blue mb-8">HOW TO PLAY</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { step: '1', text: 'CREATE ACCOUNT', icon: '👤' },
            { step: '2', text: 'PICK DIFFICULTY', icon: '🎯' },
            { step: '3', text: 'GUESS LETTERS', icon: '🔤' },
            { step: '4', text: 'WIN & SCORE!', icon: '🎉' },
          ].map((item, index) => (
            <div 
              key={item.step}
              className="arcade-panel p-4 rounded-xl animate-pixel-pop"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="text-3xl mb-2">{item.icon}</div>
              <div className="font-pixel text-2xl text-neon-pink mb-2">{item.step}</div>
              <p className="font-arcade text-sm text-gray-400">{item.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Decorative Arcade Cabinet Border */}
      <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-neon-pink via-neon-blue to-neon-green opacity-50" />
    </div>
  );
}

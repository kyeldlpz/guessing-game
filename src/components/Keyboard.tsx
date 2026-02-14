'use client';

import { arcadeSounds } from '@/lib/sounds';

interface KeyboardProps {
  guessedLetters: string[];
  word: string;
  onGuess: (letter: string) => void;
  disabled: boolean;
}

export default function Keyboard({ guessedLetters, word, onGuess, disabled }: KeyboardProps) {
  const letters = 'abcdefghijklmnopqrstuvwxyz'.split('');

  const getLetterStatus = (letter: string) => {
    if (!guessedLetters.includes(letter)) return 'default';
    if (word.toLowerCase().includes(letter)) return 'correct';
    return 'incorrect';
  };

  const handleClick = (letter: string) => {
    arcadeSounds.playKeyPress();
    onGuess(letter);
  };

  const handleHover = () => {
    arcadeSounds.playHover();
  };

  return (
    <div className="flex flex-wrap justify-center gap-2 max-w-2xl mx-auto">
      {letters.map((letter) => {
        const status = getLetterStatus(letter);
        const isGuessed = guessedLetters.includes(letter);

        return (
          <button
            key={letter}
            onClick={() => handleClick(letter)}
            onMouseEnter={handleHover}
            disabled={disabled || isGuessed}
            className={`
              w-10 h-10 sm:w-12 sm:h-12 
              font-pixel text-sm sm:text-base
              rounded-lg transition-all duration-150
              flex items-center justify-center
              ${status === 'correct' 
                ? 'bg-neon-green/20 text-neon-green border-2 border-neon-green shadow-neon-green cursor-not-allowed' 
                : status === 'incorrect'
                  ? 'bg-red-900/30 text-red-400 border-2 border-red-500/50 cursor-not-allowed opacity-50'
                  : 'arcade-btn text-neon-blue hover:text-neon-pink hover:border-neon-pink hover:shadow-neon-pink active:scale-95'
              }
            `}
            style={{
              textShadow: status === 'correct' 
                ? '0 0 10px #39ff14' 
                : status === 'incorrect'
                  ? 'none'
                  : '0 0 5px #00ffff',
            }}
            aria-label={`Guess letter ${letter.toUpperCase()}`}
          >
            {letter.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}

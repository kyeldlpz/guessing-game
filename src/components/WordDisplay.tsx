'use client';

interface WordDisplayProps {
  maskedWord: string[];
  status: 'playing' | 'won' | 'lost';
}

export default function WordDisplay({ maskedWord, status }: WordDisplayProps) {
  return (
    <div className="flex justify-center items-center gap-2 sm:gap-4 flex-wrap py-4">
      {maskedWord.map((letter, index) => (
        <div
          key={index}
          className={`
            w-10 h-14 sm:w-14 sm:h-18 flex items-center justify-center
            font-pixel text-xl sm:text-2xl uppercase
            border-b-4 transition-all duration-300
            ${letter === '_' 
              ? 'border-neon-blue/50 text-neon-blue/30' 
              : status === 'won'
                ? 'border-neon-green text-neon-green animate-float'
                : status === 'lost'
                  ? 'border-red-500 text-red-400'
                  : 'border-neon-pink text-neon-pink'
            }
          `}
          style={{
            textShadow: letter !== '_' 
              ? status === 'won' 
                ? '0 0 10px #39ff14, 0 0 20px #39ff14'
                : status === 'lost'
                  ? '0 0 10px #ff0040'
                  : '0 0 10px #ff00ff, 0 0 20px #ff00ff'
              : 'none',
            animationDelay: status === 'won' ? `${index * 0.1}s` : '0s',
          }}
        >
          {letter === '_' ? (
            <span className="animate-blink">_</span>
          ) : (
            letter
          )}
        </div>
      ))}
    </div>
  );
}

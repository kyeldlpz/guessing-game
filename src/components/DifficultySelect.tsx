'use client';

import { Difficulty } from '@/lib/words';
import { arcadeSounds } from '@/lib/sounds';

interface DifficultySelectProps {
  selected: Difficulty;
  onChange: (difficulty: Difficulty) => void;
}

export default function DifficultySelect({ selected, onChange }: DifficultySelectProps) {
  const difficulties: { 
    value: Difficulty; 
    label: string; 
    description: string; 
    color: string;
    glowColor: string;
    icon: string;
  }[] = [
    {
      value: 'easy',
      label: 'EASY',
      description: '10 TRIES • 1x PTS',
      color: 'text-neon-green border-neon-green',
      glowColor: '#39ff14',
      icon: '👶',
    },
    {
      value: 'medium',
      label: 'MEDIUM',
      description: '8 TRIES • 1.5x PTS',
      color: 'text-neon-yellow border-neon-yellow',
      glowColor: '#ffff00',
      icon: '🎮',
    },
    {
      value: 'hard',
      label: 'HARD',
      description: '6 TRIES • 2x PTS',
      color: 'text-neon-pink border-neon-pink',
      glowColor: '#ff00ff',
      icon: '💀',
    },
  ];

  const handleSelect = (diff: Difficulty) => {
    arcadeSounds.playClick();
    onChange(diff);
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 justify-center">
      {difficulties.map((diff) => (
        <button
          key={diff.value}
          onClick={() => handleSelect(diff.value)}
          className={`
            arcade-btn px-6 py-4 rounded-xl border-2 transition-all duration-200
            ${diff.color}
            ${selected === diff.value 
              ? 'scale-105 animate-neon-pulse' 
              : 'opacity-60 hover:opacity-100'
            }
          `}
          style={{
            boxShadow: selected === diff.value 
              ? `0 0 20px ${diff.glowColor}, 0 0 40px ${diff.glowColor}40`
              : 'none',
            textShadow: `0 0 10px ${diff.glowColor}`,
          }}
        >
          <div className="text-3xl mb-2">{diff.icon}</div>
          <div className="font-pixel text-sm">{diff.label}</div>
          <div className="font-arcade text-lg opacity-80 mt-1">{diff.description}</div>
        </button>
      ))}
    </div>
  );
}

// Word bank organized by difficulty level
// Based on your original guess.py word bank with additions

export const wordBank = {
  easy: [
    'apple', 'grape', 'melon', 'peach', 'plum', 'fig', 'kiwi', 'mango',
    'onion', 'cherry', 'banana', 'orange', 'carrot', 'potato', 'tomato',
    'garlic', 'lemon', 'olive', 'berry', 'pear'
  ],
  medium: [
    'avocado', 'apricot', 'walnut', 'cashew', 'almond', 'pecan', 'papaya',
    'lettuce', 'spinach', 'pumpkin', 'cucumber', 'eggplant', 'broccoli',
    'coconut', 'cabbage', 'radish', 'turnip', 'celery', 'ginger', 'pepper'
  ],
  hard: [
    'pistachio', 'raspberry', 'strawberry', 'blueberry', 'blackberry',
    'watermelon', 'pineapple', 'cauliflower', 'dragonfruit', 'jackfruit',
    'brazilnut', 'macadamia', 'sunflower', 'pomegranate', 'cantaloupe',
    'artichoke', 'asparagus', 'zucchini', 'cranberry', 'tangerine'
  ]
};

export type Difficulty = 'easy' | 'medium' | 'hard';

export function getRandomWord(difficulty: Difficulty): string {
  const words = wordBank[difficulty];
  return words[Math.floor(Math.random() * words.length)];
}

export function getDifficultyConfig(difficulty: Difficulty): { maxAttempts: number; scoreMultiplier: number } {
  switch (difficulty) {
    case 'easy':
      return { maxAttempts: 10, scoreMultiplier: 1 };
    case 'medium':
      return { maxAttempts: 8, scoreMultiplier: 1.5 };
    case 'hard':
      return { maxAttempts: 6, scoreMultiplier: 2 };
    default:
      return { maxAttempts: 10, scoreMultiplier: 1 };
  }
}

export function calculateScore(
  difficulty: Difficulty,
  attemptsLeft: number,
  maxAttempts: number,
  wordLength: number
): number {
  const { scoreMultiplier } = getDifficultyConfig(difficulty);
  const attemptBonus = (attemptsLeft / maxAttempts) * 50;
  const lengthBonus = wordLength * 5;
  const baseScore = 100;
  
  return Math.round((baseScore + attemptBonus + lengthBonus) * scoreMultiplier);
}

export function maskWord(word: string, guessedLetters: string[]): string[] {
  return word.split('').map(letter => 
    guessedLetters.includes(letter.toLowerCase()) ? letter : '_'
  );
}

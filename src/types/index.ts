// Type definitions for the Hangman game

export interface User {
  id: number;
  username: string;
  password: string;
  created_at: string;
}

export interface GameSession {
  id: string;
  user_id: number;
  word: string;
  difficulty: 'easy' | 'medium' | 'hard';
  guessedLetters: string[];
  attemptsLeft: number;
  maxAttempts: number;
  status: 'playing' | 'won' | 'lost';
  score: number;
  startedAt: string;
  completedAt?: string;
}

export interface LeaderboardEntry {
  username: string;
  totalScore: number;
  gamesPlayed: number;
  gamesWon: number;
  winRate: number;
  bestScore: number;
}

export interface GameState {
  word: string;
  maskedWord: string[];
  guessedLetters: string[];
  attemptsLeft: number;
  maxAttempts: number;
  status: 'playing' | 'won' | 'lost';
  difficulty: 'easy' | 'medium' | 'hard';
  score: number;
  hint?: string;
  round?: number;
  totalScore?: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface AuthPayload {
  userId: number;
  username: string;
}


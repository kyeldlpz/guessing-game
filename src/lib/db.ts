import fs from 'fs';
import path from 'path';

// Database file path - stored in project root
const DB_PATH = path.join(process.cwd(), 'hangman-db.json');

// Database schema
interface Database {
  users: UserRow[];
  games: GameRow[];
}

// Load database from file
function loadDatabase(): Database {
  try {
    if (fs.existsSync(DB_PATH)) {
      const data = fs.readFileSync(DB_PATH, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading database:', error);
  }
  return { users: [], games: [] };
}

// Save database to file
function saveDatabase(db: Database): void {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
  } catch (error) {
    console.error('Error saving database:', error);
  }
}

// User operations
export const userQueries = {
  async findByUsername(username: string): Promise<UserRow | undefined> {
    const db = loadDatabase();
    return db.users.find(u => u.username.toLowerCase() === username.toLowerCase());
  },
  
  async create(username: string, password: string): Promise<number> {
    const db = loadDatabase();
    const id = db.users.length > 0 ? Math.max(...db.users.map(u => u.id)) + 1 : 1;
    const newUser: UserRow = {
      id,
      username,
      password,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveDatabase(db);
    return id;
  },
  
  async findById(id: number): Promise<UserRow | undefined> {
    const db = loadDatabase();
    return db.users.find(u => u.id === id);
  },
};

// Game operations
export const gameQueries = {
  async create(
    id: string,
    userId: number,
    word: string,
    hint: string,
    difficulty: string,
    maskedWord: string,
    guessedLetters: string,
    attemptsLeft: number,
    maxAttempts: number,
    round: number = 1,
    totalScore: number = 0
  ): Promise<void> {
    const db = loadDatabase();
    const newGame: GameRow = {
      id,
      user_id: userId,
      word,
      hint,
      difficulty,
      status: 'playing',
      masked_word: maskedWord,
      guessed_letters: guessedLetters,
      attempts_left: attemptsLeft,
      max_attempts: maxAttempts,
      score: 0,
      round,
      total_score: totalScore,
      used_words: JSON.stringify([word.toLowerCase()]),
      started_at: new Date().toISOString(),
      completed_at: null,
    };
    db.games.push(newGame);
    saveDatabase(db);
  },
  
  async findById(id: string): Promise<GameRow | undefined> {
    const db = loadDatabase();
    return db.games.find(g => g.id === id);
  },
  
  async update(
    maskedWord: string,
    guessedLetters: string,
    attemptsLeft: number,
    status: string,
    score: number,
    completedAt: string | null,
    id: string
  ): Promise<void> {
    const db = loadDatabase();
    const gameIndex = db.games.findIndex(g => g.id === id);
    if (gameIndex !== -1) {
      db.games[gameIndex] = {
        ...db.games[gameIndex],
        masked_word: maskedWord,
        guessed_letters: guessedLetters,
        attempts_left: attemptsLeft,
        status,
        score,
        completed_at: completedAt,
      };
      saveDatabase(db);
    }
  },
  
  async continueGame(
    id: string,
    word: string,
    hint: string,
    maskedWord: string,
    attemptsLeft: number,
    round: number,
    totalScore: number,
    usedWords: string[]
  ): Promise<void> {
    const db = loadDatabase();
    const gameIndex = db.games.findIndex(g => g.id === id);
    if (gameIndex !== -1) {
      db.games[gameIndex] = {
        ...db.games[gameIndex],
        word,
        hint,
        status: 'playing',
        masked_word: maskedWord,
        guessed_letters: JSON.stringify([]),
        attempts_left: attemptsLeft,
        score: 0,
        round,
        total_score: totalScore,
        used_words: JSON.stringify(usedWords),
        completed_at: null,
      };
      saveDatabase(db);
    }
  },
  
  async findByUserIdCompleted(userId: number): Promise<GameRow[]> {
    const db = loadDatabase();
    return db.games
      .filter(g => g.user_id === userId && (g.status === 'won' || g.status === 'lost'))
      .sort((a, b) => {
        const dateA = a.completed_at ? new Date(a.completed_at).getTime() : 0;
        const dateB = b.completed_at ? new Date(b.completed_at).getTime() : 0;
        return dateB - dateA;
      })
      .slice(0, 50);
  },
  
  async getLeaderboard(): Promise<LeaderboardRow[]> {
    const db = loadDatabase();
    
    // Group games by user
    const userStats = new Map<number, {
      username: string;
      games_played: number;
      games_won: number;
      total_score: number;
      best_score: number;
    }>();
    
    // Process ALL completed games (won or lost)
    for (const game of db.games) {
      if (game.status !== 'won' && game.status !== 'lost') continue;
      
      const user = db.users.find(u => u.id === game.user_id);
      if (!user) continue;
      
      // Calculate session score (handle old games without total_score)
      let sessionScore = game.score || 0;
      if (game.total_score !== undefined) {
        sessionScore = game.total_score + game.score;
      }
      
      // Calculate rounds won (old games = 1 if won, 0 if lost)
      let roundsWon = game.status === 'won' ? 1 : 0;
      if (game.round !== undefined) {
        roundsWon = (game.round || 1) - 1; // Rounds completed before this one
      }
      
      const existing = userStats.get(game.user_id);
      if (existing) {
        existing.games_played++;
        if (game.status === 'won') existing.games_won++;
        existing.total_score += sessionScore;
        existing.best_score = Math.max(existing.best_score, sessionScore);
      } else {
        userStats.set(game.user_id, {
          username: user.username,
          games_played: 1,
          games_won: game.status === 'won' ? 1 : 0,
          total_score: sessionScore,
          best_score: sessionScore,
        });
      }
    }
    
    // Convert to array and sort by best score
    return Array.from(userStats.values())
      .sort((a, b) => b.best_score - a.best_score)
      .slice(0, 20);
  },
};

// Types for database rows
export interface UserRow {
  id: number;
  username: string;
  password: string;
  created_at: string;
  updated_at: string;
}

export interface GameRow {
  id: string;
  user_id: number;
  word: string;
  hint: string;
  difficulty: string;
  status: string;
  masked_word: string;
  guessed_letters: string;
  attempts_left: number;
  max_attempts: number;
  score: number;
  round: number;
  total_score: number;
  used_words: string;
  started_at: string;
  completed_at: string | null;
}

export interface LeaderboardRow {
  username: string;
  games_played: number;
  games_won: number;
  total_score: number;
  best_score: number;
}

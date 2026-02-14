import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { gameQueries } from '@/lib/db';
import { getDifficultyConfig, maskWord } from '@/lib/words';
import { getRandomWord } from '@/lib/wordBank';
import { ApiResponse, GameState } from '@/types';
import { Difficulty } from '@/lib/words';
import { randomUUID } from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Please login to play',
      }, { status: 401 });
    }

    const { difficulty = 'medium' } = await request.json();

    // Validate difficulty
    if (!['easy', 'medium', 'hard'].includes(difficulty)) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Invalid difficulty level',
      }, { status: 400 });
    }

    const wordEntry = getRandomWord(difficulty as Difficulty);
    const { maxAttempts } = getDifficultyConfig(difficulty as Difficulty);
    const maskedWord = maskWord(wordEntry.word, []);
    const gameId = randomUUID();

    // Create game session in database
    await gameQueries.create(
      gameId,
      session.userId,
      wordEntry.word,
      wordEntry.hint,
      difficulty,
      JSON.stringify(maskedWord),
      JSON.stringify([]),
      maxAttempts,
      maxAttempts,
      1, // round
      0  // totalScore
    );

    // Return game state (without revealing the word)
    const gameState: GameState = {
      word: '', // Don't send actual word to client
      maskedWord,
      guessedLetters: [],
      attemptsLeft: maxAttempts,
      maxAttempts,
      status: 'playing',
      difficulty: difficulty as Difficulty,
      score: 0,
      hint: wordEntry.hint,
      round: 1,
      totalScore: 0,
    };

    return NextResponse.json<ApiResponse<{ gameId: string; gameState: GameState }>>({
      success: true,
      data: {
        gameId,
        gameState,
      },
    });

  } catch (error) {
    console.error('Start game error:', error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}

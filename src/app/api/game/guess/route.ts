import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { gameQueries } from '@/lib/db';
import { maskWord, calculateScore } from '@/lib/words';
import { ApiResponse, GameState } from '@/types';
import { Difficulty } from '@/lib/words';

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Please login to play',
      }, { status: 401 });
    }

    const { gameId, letter } = await request.json();

    // Validation
    if (!gameId || !letter) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Game ID and letter are required',
      }, { status: 400 });
    }

    if (!/^[a-zA-Z]$/.test(letter)) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Please guess a single letter',
      }, { status: 400 });
    }

    const normalizedLetter = letter.toLowerCase();

    // Get game session
    const game = await gameQueries.findById(gameId);

    if (!game || game.user_id !== session.userId) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Game not found',
      }, { status: 404 });
    }

    if (game.status !== 'playing') {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Game has already ended',
      }, { status: 400 });
    }

    // Parse stored JSON data
    const guessedLetters: string[] = JSON.parse(game.guessed_letters);

    // Check if letter already guessed
    if (guessedLetters.includes(normalizedLetter)) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Letter already guessed',
      }, { status: 400 });
    }

    // Update guessed letters
    const newGuessedLetters = [...guessedLetters, normalizedLetter];
    let newAttemptsLeft = game.attempts_left;
    let isCorrect = false;

    // Check if letter is in word
    if (game.word.toLowerCase().includes(normalizedLetter)) {
      isCorrect = true;
    } else {
      newAttemptsLeft--;
    }

    // Get masked word
    const maskedWord = maskWord(game.word, newGuessedLetters);
    
    // Determine game status
    let status: 'playing' | 'won' | 'lost' = 'playing';
    let score = 0;
    
    if (!maskedWord.includes('_')) {
      status = 'won';
      score = calculateScore(
        game.difficulty as Difficulty,
        newAttemptsLeft,
        game.max_attempts,
        game.word.length
      );
    } else if (newAttemptsLeft <= 0) {
      status = 'lost';
    }

    // Update game in database
    const completedAt = status !== 'playing' ? new Date().toISOString() : null;
    await gameQueries.update(
      JSON.stringify(maskedWord),
      JSON.stringify(newGuessedLetters),
      newAttemptsLeft,
      status,
      score,
      completedAt,
      gameId
    );

    // Prepare response
    const gameState: GameState = {
      word: status !== 'playing' ? game.word : '', // Reveal word only when game ends
      maskedWord,
      guessedLetters: newGuessedLetters,
      attemptsLeft: newAttemptsLeft,
      maxAttempts: game.max_attempts,
      status,
      difficulty: game.difficulty as Difficulty,
      score,
      hint: game.hint,
      round: game.round || 1,
      totalScore: (game.total_score || 0) + (status === 'lost' ? score : 0),
    };

    return NextResponse.json<ApiResponse<{ gameState: GameState; isCorrect: boolean }>>({
      success: true,
      data: {
        gameState,
        isCorrect,
      },
      message: isCorrect ? 'Great guess!' : 'Wrong guess!',
    });

  } catch (error) {
    console.error('Guess error:', error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}

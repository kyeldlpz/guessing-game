import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { gameQueries } from '@/lib/db';
import { getDifficultyConfig, maskWord } from '@/lib/words';
import { getUniqueRandomWord } from '@/lib/wordBank';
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

    const { gameId } = await request.json();

    if (!gameId) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Game ID is required',
      }, { status: 400 });
    }

    // Get the current game
    const currentGame = await gameQueries.findById(gameId);

    if (!currentGame || currentGame.user_id !== session.userId) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Game not found',
      }, { status: 404 });
    }

    if (currentGame.status !== 'won') {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Cannot continue - game not won',
      }, { status: 400 });
    }

    // Calculate new values
    const newRound = (currentGame.round || 1) + 1;
    const newTotalScore = (currentGame.total_score || 0) + currentGame.score;
    const difficulty = currentGame.difficulty as Difficulty;

    // Get used words from current game session
    let usedWords: string[] = [];
    try {
      usedWords = currentGame.used_words ? JSON.parse(currentGame.used_words) : [];
    } catch {
      usedWords = [];
    }

    // Get a new unique word (not used in this session)
    const wordEntry = getUniqueRandomWord(difficulty, usedWords);
    const { maxAttempts } = getDifficultyConfig(difficulty);
    const maskedWord = maskWord(wordEntry.word, []);

    // Add new word to used words list
    usedWords.push(wordEntry.word.toLowerCase());

    // Update the game with new word for next round
    await gameQueries.continueGame(
      gameId,
      wordEntry.word,
      wordEntry.hint,
      JSON.stringify(maskedWord),
      maxAttempts,
      newRound,
      newTotalScore,
      usedWords
    );

    // Return new game state
    const gameState: GameState = {
      word: '',
      maskedWord,
      guessedLetters: [],
      attemptsLeft: maxAttempts,
      maxAttempts,
      status: 'playing',
      difficulty,
      score: 0,
      hint: wordEntry.hint,
      round: newRound,
      totalScore: newTotalScore,
    };

    return NextResponse.json<ApiResponse<{ gameId: string; gameState: GameState }>>({
      success: true,
      data: {
        gameId,
        gameState,
      },
      message: `Round ${newRound}! Keep going!`,
    });

  } catch (error) {
    console.error('Continue game error:', error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}

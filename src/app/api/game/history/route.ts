import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { gameQueries } from '@/lib/db';
import { ApiResponse } from '@/types';

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Please login to view game history',
      }, { status: 401 });
    }

    // Get last 50 completed games for the user
    const games = await gameQueries.findByUserIdCompleted(session.userId);

    // Format games for response
    const gameHistory = games.map(game => ({
      id: game.id,
      word: game.word,
      difficulty: game.difficulty,
      status: game.status,
      score: game.score,
      attemptsUsed: game.max_attempts - game.attempts_left,
      maxAttempts: game.max_attempts,
      completedAt: game.completed_at,
    }));

    return NextResponse.json<ApiResponse<typeof gameHistory>>({
      success: true,
      data: gameHistory,
    });

  } catch (error) {
    console.error('Game history error:', error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}

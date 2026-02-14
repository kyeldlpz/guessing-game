import { NextResponse } from 'next/server';
import { gameQueries } from '@/lib/db';
import { ApiResponse } from '@/types';

export async function GET() {
  try {
    // Get top 20 players by total score (computed from games table)
    const entries = await gameQueries.getLeaderboard();

    const leaderboardData = entries.map((entry, index) => ({
      rank: index + 1,
      username: entry.username,
      totalScore: entry.total_score || 0,
      gamesPlayed: entry.games_played || 0,
      gamesWon: entry.games_won || 0,
      winRate: entry.games_played > 0 
        ? Math.round((entry.games_won / entry.games_played) * 100) 
        : 0,
      bestScore: entry.best_score || 0,
    }));

    return NextResponse.json<ApiResponse<typeof leaderboardData>>({
      success: true,
      data: leaderboardData,
    });

  } catch (error) {
    console.error('Leaderboard error:', error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}

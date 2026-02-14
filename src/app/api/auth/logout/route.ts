import { NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/auth';
import { ApiResponse } from '@/types';

export async function POST() {
  try {
    await clearSessionCookie();

    return NextResponse.json<ApiResponse>({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}

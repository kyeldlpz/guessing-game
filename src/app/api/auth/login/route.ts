import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { userQueries } from '@/lib/db';
import { encrypt, setSessionCookie } from '@/lib/auth';
import { ApiResponse, AuthPayload } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();

    // Validation
    if (!username || !password) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Username and password are required',
      }, { status: 400 });
    }

    // Find user
    const user = await userQueries.findByUsername(username);

    if (!user) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Invalid username or password',
      }, { status: 401 });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Invalid username or password',
      }, { status: 401 });
    }

    // Create session token
    const payload: AuthPayload = {
      userId: user.id,
      username: user.username,
    };

    const token = await encrypt(payload);
    await setSessionCookie(token);

    return NextResponse.json<ApiResponse<{ username: string }>>({
      success: true,
      message: 'Logged in successfully',
      data: { username: user.username },
    });

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}

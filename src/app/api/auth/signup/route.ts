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

    if (username.length < 3) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Username must be at least 3 characters',
      }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Password must be at least 6 characters',
      }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await userQueries.findByUsername(username);

    if (existingUser) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Username already taken',
      }, { status: 400 });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const userId = await userQueries.create(username, hashedPassword);

    // Create session token
    const payload: AuthPayload = {
      userId,
      username,
    };

    const token = await encrypt(payload);
    await setSessionCookie(token);

    return NextResponse.json<ApiResponse<{ username: string }>>({
      success: true,
      message: 'Account created successfully',
      data: { username },
    }, { status: 201 });

  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 });
  }
}

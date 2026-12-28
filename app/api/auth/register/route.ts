import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import clientPromise, { getDatabaseName } from '@/lib/mongodb';
import { sendEmailVerificationEmail } from '@/lib/email';

const CODE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // 1 minute between code sends

const generateCode = (): string => {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return String(100000 + (array[0] % 900000));
};

const hashCode = async (emailLower: string, code: string): Promise<string> => {
  const data = new TextEncoder().encode(`${emailLower}:${code}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
};

export async function POST(request: NextRequest) {
  try {
    const { username, email, password, confirmPassword, ref, phone } = await request.json();

    // Validation
    if (!username || !email || !password || !confirmPassword || !phone) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: 'Passwords do not match' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Phone validation — allow digits, spaces, +, -, (), . and require 7-15 digits
    const phoneDigits = String(phone).replace(/\D/g, '');
    if (phoneDigits.length < 7 || phoneDigits.length > 15 || !/^[+()\-.\s\d]+$/.test(String(phone).trim())) {
      return NextResponse.json(
        { error: 'Invalid phone number' },
        { status: 400 }
      );
    }

    const emailLower = String(email).trim().toLowerCase();

    // Connect to database
    const client = await clientPromise;
    const db = client.db(getDatabaseName());
    const usersCollection = db.collection('users');
    const pendingCollection = db.collection('pending_registrations');

    // Check if user already exists (username must be unique)
    const existingUser = await usersCollection.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      if (existingUser.email === email) {
        return NextResponse.json(
          { error: 'Email already registered' },
          { status: 400 }
        );
      }
      if (existingUser.username === username) {
        return NextResponse.json(
          { error: 'Username already taken' },
          { status: 400 }
        );
      }
    }

    // Throttle resends — one code email per minute per address
    const existingPending = await pendingCollection.findOne({ emailLower });
    if (
      existingPending &&
      Date.now() - new Date(existingPending.updatedAt).getTime() < RESEND_COOLDOWN_MS
    ) {
      return NextResponse.json(
        { error: 'Please wait a moment before requesting a new code' },
        { status: 429 }
      );
    }

    // Housekeeping: drop expired pending registrations
    await pendingCollection.deleteMany({ expiresAt: { $lt: new Date() } });

    // Hash password now — the plaintext never touches the database
    const hashedPassword = await bcrypt.hash(password, 12);
    const code = generateCode();
    const codeHash = await hashCode(emailLower, code);
    const now = new Date();

    await pendingCollection.updateOne(
      { emailLower },
      {
        $set: {
          username,
          email,
          emailLower,
          phone: String(phone).trim(),
          passwordHash: hashedPassword,
          ref: ref || null,
          codeHash,
          attempts: 0,
          expiresAt: new Date(now.getTime() + CODE_TTL_MS),
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );

    // Send the verification code — fail loudly so the user knows to retry
    try {
      await sendEmailVerificationEmail(email, username, code);
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
      return NextResponse.json(
        { error: 'Failed to send verification email. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      requiresVerification: true,
      email,
      message: 'Verification code sent to your email',
    });

  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

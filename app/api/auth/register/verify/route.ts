import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import clientPromise, { getDatabaseName } from '@/lib/mongodb';
import { createDefaultUser } from '@/lib/models/User';
import { sendWelcomeEmail } from '@/lib/email';

const MAX_ATTEMPTS = 5;

const hashCode = async (emailLower: string, code: string): Promise<string> => {
  const data = new TextEncoder().encode(`${emailLower}:${code}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
};

export async function POST(request: NextRequest) {
  try {
    const { email, code } = await request.json();

    if (!email || !code) {
      return NextResponse.json(
        { error: 'Email and verification code are required' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db(getDatabaseName());
    const usersCollection = db.collection('users');
    const pendingCollection = db.collection('pending_registrations');

    const emailLower = String(email).trim().toLowerCase();
    const pending = await pendingCollection.findOne({ emailLower });

    if (!pending) {
      return NextResponse.json(
        { error: 'No pending registration found. Please sign up again.' },
        { status: 400 }
      );
    }

    if (new Date(pending.expiresAt) < new Date()) {
      await pendingCollection.deleteOne({ _id: pending._id });
      return NextResponse.json(
        { error: 'Verification code expired. Please request a new one.' },
        { status: 400 }
      );
    }

    if ((pending.attempts || 0) >= MAX_ATTEMPTS) {
      return NextResponse.json(
        { error: 'Too many incorrect attempts. Please request a new code.' },
        { status: 400 }
      );
    }

    const submittedHash = await hashCode(emailLower, String(code).trim());
    if (submittedHash !== pending.codeHash) {
      await pendingCollection.updateOne(
        { _id: pending._id },
        { $inc: { attempts: 1 }, $set: { updatedAt: new Date() } }
      );
      return NextResponse.json(
        { error: 'Invalid verification code' },
        { status: 400 }
      );
    }

    // Re-check uniqueness — username/email may have been taken during the code window
    const existingUser = await usersCollection.findOne({
      $or: [{ email: pending.email }, { username: pending.username }]
    });
    if (existingUser) {
      await pendingCollection.deleteOne({ _id: pending._id });
      return NextResponse.json(
        { error: 'This email or username is no longer available. Please register again.' },
        { status: 400 }
      );
    }

    // Email verified — create the account
    const userData = createDefaultUser({
      username: pending.username,
      email: pending.email,
      password: pending.passwordHash,
      phone: pending.phone,
    });

    const result = await usersCollection.insertOne({
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Attribute referral (stored on the pending doc, falling back to referral_code cookie)
    try {
      const { attributeReferral } = await import('@/lib/referral-helpers');
      const refCode = pending.ref || request.cookies.get('referral_code')?.value;
      await attributeReferral(db, result.insertedId, refCode, {
        username: pending.username,
        email: pending.email,
      });
    } catch (referralError) {
      console.error('Referral attribution error:', referralError);
    }

    // Consume the pending registration
    await pendingCollection.deleteOne({ _id: pending._id });

    // Send welcome email (non-fatal)
    try {
      await sendWelcomeEmail(pending.email, pending.username);
    } catch (emailError) {
      console.error('Failed to send welcome email:', emailError);
    }

    // Create JWT token for automatic login
    const token = jwt.sign(
      {
        userId: result.insertedId.toString(),
        email: userData.email,
        role: userData.role
      },
      process.env.NEXTAUTH_SECRET!,
      { expiresIn: '7d' }
    );

    const { password: _, ...userResponse } = userData;

    const response = NextResponse.json({
      success: true,
      message: 'Account created successfully! Welcome email sent.',
      user: {
        ...userResponse,
        _id: result.insertedId,
      },
      token
    });

    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60,
      path: '/'
    });

    return response;

  } catch (error) {
    console.error('Email verification error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

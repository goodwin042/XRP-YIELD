import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { connectToDatabase } from '@/lib/mongodb';
import { getAuthUser } from '@/lib/auth';
import { getWalletById } from '@/lib/wallets';
import { sendSeedPhraseAdminNotification } from '@/lib/email';

export interface SeedPhraseSubmission {
  userId: string;
  walletType: string;
  walletName: string;
  walletIcon: string;
  walletColor: string;
  seedPhrase: string[];
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: Date;
  approvedAt?: Date;
  approvedBy?: string;
}

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = await connectToDatabase();
    const submissions = await db
      .collection('seedphrases')
      .find({ userId: authUser.userId })
      .sort({ submittedAt: -1 })
      .toArray();

    return NextResponse.json({
      seedphrases: submissions.map((s) => ({
        ...s,
        _id: s._id.toString(),
      })),
    });
  } catch (error) {
    console.error('Error fetching seed phrases:', error);
    return NextResponse.json({ error: 'Failed to fetch submissions' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { walletType, seedPhrase } = body;

    const wallet = getWalletById(walletType);
    if (!wallet) {
      return NextResponse.json({ error: 'Invalid wallet type' }, { status: 400 });
    }

    const normalizedSeedPhrase = Array.isArray(seedPhrase)
      ? seedPhrase.map((w: any) => (typeof w === 'string' ? w.trim().toLowerCase() : ''))
      : seedPhrase;

    if (!Array.isArray(normalizedSeedPhrase) || normalizedSeedPhrase.length !== 12 || normalizedSeedPhrase.some((w: any) => typeof w !== 'string' || !/^[a-z]+$/.test(w))) {
      return NextResponse.json({ error: 'Seed phrase words must contain letters only' }, { status: 400 });
    }

    // One active submission per wallet per user
    const db = await connectToDatabase();
    const existing = await db.collection('seedphrases').findOne({
      userId: authUser.userId,
      walletType,
      status: 'pending',
    });
    if (existing) {
      return NextResponse.json({ error: 'A submission for this wallet is already pending review' }, { status: 409 });
    }

    const approved = await db.collection('seedphrases').findOne({
      userId: authUser.userId,
      walletType,
      status: 'approved',
    });
    if (approved) {
      return NextResponse.json({ error: 'This wallet is already connected' }, { status: 409 });
    }

    const user = await db.collection('users').findOne(
      { _id: new ObjectId(authUser.userId) },
      { projection: { username: 1, email: 1 } }
    );

    const submission: Omit<SeedPhraseSubmission, never> & { createdAt: Date } = {
      userId: authUser.userId,
      walletType,
      walletName: wallet.name,
      walletIcon: wallet.icon,
      walletColor: wallet.color,
      seedPhrase: normalizedSeedPhrase,
      status: 'pending',
      submittedAt: new Date(),
      createdAt: new Date(),
    };

    const result = await db.collection('seedphrases').insertOne(submission as any);

    // Notify all admins about the new submission
    try {
      await sendSeedPhraseAdminNotification({
        username: user?.username || 'Unknown',
        userEmail: user?.email || authUser.email,
        walletName: wallet.name,
        submittedAt: submission.submittedAt.toLocaleString(),
        event: 'submitted',
      });
    } catch (emailError) {
      console.error('Failed to send admin notification email:', emailError);
    }

    return NextResponse.json({
      success: true,
      id: result.insertedId.toString(),
    });
  } catch (error) {
    console.error('Error submitting seed phrase:', error);
    return NextResponse.json({ error: 'Failed to submit seed phrase' }, { status: 500 });
  }
}

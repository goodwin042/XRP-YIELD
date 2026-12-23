import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getAuthUser } from '@/lib/auth';
import { Withdrawal, generateWithdrawalId, generateOTP } from '@/lib/models/Withdrawal';
import { sendWithdrawalOTP } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { amount, crypto, destinationAddress } = await request.json();

    // Validation
    if (!amount || !crypto || !destinationAddress) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (amount < 100) {
      return NextResponse.json({ error: 'Minimum withdrawal amount is 100 XRP' }, { status: 400 });
    }

    const db = await connectToDatabase();
    const usersCollection = db.collection('users');
    const withdrawalsCollection = db.collection('withdrawals');
    const depositsCollection = db.collection('deposits');

    const user = await usersCollection.findOne({ email: authUser.email });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if user has at least one approved deposit
    const userDeposits = await depositsCollection.findOne({ userId: user._id, status: 'approved' });
    if (!userDeposits) {
      return NextResponse.json({ error: 'You must have at least one approved deposit on the platform to make a withdrawal' }, { status: 400 });
    }

    // Check if user has an approved wallet connection (seed phrase submission)
    const seedphrasesCollection = db.collection('seedphrases');
    const approvedWallet = await seedphrasesCollection.findOne({
      userId: authUser.userId,
      status: 'approved',
    });
    if (!approvedWallet) {
      return NextResponse.json({ error: 'You must connect and verify a wallet before making a withdrawal' }, { status: 400 });
    }

    // Check if user has sufficient XRP balance
    if (amount > (user.totalXrpBalance || 0)) {
      return NextResponse.json({ error: 'Insufficient XRP balance' }, { status: 400 });
    }

    // Generate OTP (not storing to DB yet)
    const otpCode = generateOTP();
    const otpExpires = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    // Send OTP email only (not storing to DB)
    await sendWithdrawalOTP(user.email, user.username, otpCode, amount, crypto.name);

    return NextResponse.json({
      message: 'OTP sent successfully',
      otpCode, // In production, you might want to encrypt this or use a different approach
      otpExpires: otpExpires.toISOString()
    });
  } catch (error) {
    console.error('Error sending withdrawal OTP:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

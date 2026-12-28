import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { uploadImage } from '@/lib/cloudinary';
import { sendDepositNotificationToAdmins } from '@/lib/email';
import { createDeposit } from '@/lib/models/Deposit';
import { notifyUser } from '@/lib/notifications';
import { ObjectId } from 'mongodb';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    const amount = parseFloat(formData.get('amount') as string);
    const paymentMethod = formData.get('paymentMethod') as string;
    // Proof image is optional — only upload to Cloudinary when provided
    const file = formData.get('proofImage');
    const hasProof = file instanceof File && file.size > 0;
    const userId = formData.get('userId') as string;
    const username = formData.get('username') as string;
    const userEmail = formData.get('userEmail') as string;

    // Validate required fields
    if (!amount || !paymentMethod || !userId || !username || !userEmail) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (!ObjectId.isValid(userId)) {
      return NextResponse.json(
        { error: 'Invalid user' },
        { status: 400 }
      );
    }

    if (amount <= 0) {
      return NextResponse.json(
        { error: 'Amount must be greater than 0' },
        { status: 400 }
      );
    }

    // Upload proof image to Cloudinary only when one was provided
    let proofImageUrl: string | undefined;
    if (hasProof && file instanceof File) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const cloudinaryResult = await uploadImage(buffer, 'deposit-proofs');
      proofImageUrl = cloudinaryResult.secure_url;
    }
    
    // Connect to database
    const db = await connectToDatabase();
    const depositsCollection = db.collection('deposits');

    // Create deposit record
    const depositData = createDeposit({
      userId: new ObjectId(userId),
      username,
      userEmail,
      amount,
      paymentMethod,
      proofImage: proofImageUrl,
    });

    const result = await depositsCollection.insertOne({
      ...depositData,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Send email notification to all admins (non-fatal — deposit is already saved)
    try {
      await sendDepositNotificationToAdmins({
        depositId: result.insertedId.toString(),
        username,
        userEmail,
        amount,
        paymentMethod,
        proofImage: proofImageUrl,
        transactionId: depositData.transactionId!,
      });
    } catch (emailError) {
      console.error('Failed to send deposit admin notification:', emailError);
    }

    await notifyUser(
      new ObjectId(userId),
      'deposit',
      'Deposit Submitted',
      `Your deposit of ${amount.toLocaleString()} XRP via ${paymentMethod} has been submitted and is pending verification.`,
      { depositId: result.insertedId.toString(), amount, paymentMethod, status: 'pending', transactionId: depositData.transactionId }
    );

    return NextResponse.json({
      success: true,
      message: 'Deposit submitted successfully',
      depositId: result.insertedId.toString(),
      transactionId: depositData.transactionId,
    });

  } catch (error) {
    console.error('Deposit submission error:', error);
    return NextResponse.json(
      { error: 'Failed to submit deposit' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Connect to database
    const db = await connectToDatabase();
    const depositsCollection = db.collection('deposits');

    // Get user's deposits
    const deposits = await depositsCollection
      .find({ userId: new ObjectId(userId) })
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      success: true,
      deposits,
    });

  } catch (error) {
    console.error('Get deposits error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch deposits' },
      { status: 500 }
    );
  }
}

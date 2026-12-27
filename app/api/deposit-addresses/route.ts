import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import {
  DEPOSIT_ADDRESSES_COLLECTION,
  serializeDepositAddress,
  type DepositAddress,
} from '@/lib/models/DepositAddress';

// Public endpoint: returns active deposit addresses for a coin.
// Deposit addresses are meant to be shared with users, so no auth required —
// the checkout page itself sits behind the dashboard login.
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const coin = searchParams.get('coin')?.trim().toLowerCase();

    if (!coin) {
      return NextResponse.json(
        { error: 'coin query param is required' },
        { status: 400 }
      );
    }

    const db = await connectToDatabase();
    const collection = db.collection<DepositAddress>(DEPOSIT_ADDRESSES_COLLECTION);

    const addresses = await collection
      .find({ coin, isActive: true })
      .sort({ createdAt: 1 })
      .toArray();

    return NextResponse.json({
      success: true,
      addresses: addresses.map(serializeDepositAddress),
    });
  } catch (error) {
    console.error('Get deposit addresses error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch deposit addresses' },
      { status: 500 }
    );
  }
}

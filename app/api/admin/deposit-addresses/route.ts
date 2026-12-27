import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdmin } from '@/lib/admin-auth';
import {
  DEPOSIT_ADDRESSES_COLLECTION,
  isValidXrpAddress,
  serializeDepositAddress,
  type DepositAddress,
  type DepositAddressInput,
} from '@/lib/models/DepositAddress';

const parseInput = (body: Record<string, unknown>): DepositAddressInput | { error: string } => {
  const coin = String(body?.coin ?? '').trim().toLowerCase();
  const name = String(body?.name ?? '').trim();
  const label = String(body?.label ?? '').trim();
  const address = String(body?.address ?? '').trim();
  const network = String(body?.network ?? '').trim();
  const isActive = body?.isActive === undefined ? true : Boolean(body.isActive);

  if (!coin || !name || !address || !network) {
    return { error: 'coin, name, address and network are required' };
  }

  if (coin === 'xrp' && !isValidXrpAddress(address)) {
    return { error: 'Invalid XRP address format' };
  }

  const input: DepositAddressInput = { coin, name, address, network, isActive };
  if (label) input.label = label;
  return input;
};

export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateAdmin(request);
    if (auth.error || !auth.db) {
      return NextResponse.json(
        { error: auth.error || 'Authentication failed' },
        { status: auth.status }
      );
    }

    const addresses = await auth.db
      .collection<DepositAddress>(DEPOSIT_ADDRESSES_COLLECTION)
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      success: true,
      addresses: addresses.map(serializeDepositAddress),
    });
  } catch (error) {
    console.error('Admin get deposit addresses error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch deposit addresses' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateAdmin(request);
    if (auth.error || !auth.db) {
      return NextResponse.json(
        { error: auth.error || 'Authentication failed' },
        { status: auth.status }
      );
    }

    const body = await request.json();
    const parsed = parseInput(body);
    if ('error' in parsed) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const collection = auth.db.collection<DepositAddress>(DEPOSIT_ADDRESSES_COLLECTION);

    const duplicate = await collection.findOne({
      coin: parsed.coin,
      address: parsed.address,
    });
    if (duplicate) {
      return NextResponse.json(
        { error: 'This address is already configured for this coin' },
        { status: 409 }
      );
    }

    const now = new Date();
    const doc: DepositAddress = {
      ...parsed,
      createdAt: now,
      updatedAt: now,
    };

    const result = await collection.insertOne(doc);

    return NextResponse.json({
      success: true,
      address: serializeDepositAddress({ ...doc, _id: result.insertedId }),
    });
  } catch (error) {
    console.error('Admin create deposit address error:', error);
    return NextResponse.json(
      { error: 'Failed to create deposit address' },
      { status: 500 }
    );
  }
}

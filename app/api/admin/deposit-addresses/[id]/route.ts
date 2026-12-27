import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdmin } from '@/lib/admin-auth';
import { ObjectId } from 'mongodb';
import {
  DEPOSIT_ADDRESSES_COLLECTION,
  isValidXrpAddress,
  serializeDepositAddress,
  type DepositAddress,
} from '@/lib/models/DepositAddress';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await authenticateAdmin(request);
    if (auth.error || !auth.db) {
      return NextResponse.json(
        { error: auth.error || 'Authentication failed' },
        { status: auth.status }
      );
    }

    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid address id' }, { status: 400 });
    }

    const body = await request.json();
    const coin = String(body?.coin ?? '').trim().toLowerCase();
    const name = String(body?.name ?? '').trim();
    const label = String(body?.label ?? '').trim();
    const address = String(body?.address ?? '').trim();
    const network = String(body?.network ?? '').trim();
    const isActive = body?.isActive === undefined ? true : Boolean(body.isActive);

    if (!coin || !name || !address || !network) {
      return NextResponse.json(
        { error: 'coin, name, address and network are required' },
        { status: 400 }
      );
    }

    if (coin === 'xrp' && !isValidXrpAddress(address)) {
      return NextResponse.json({ error: 'Invalid XRP address format' }, { status: 400 });
    }

    const collection = auth.db.collection<DepositAddress>(DEPOSIT_ADDRESSES_COLLECTION);
    const objectId = new ObjectId(id);

    const duplicate = await collection.findOne({
      _id: { $ne: objectId },
      coin,
      address,
    });
    if (duplicate) {
      return NextResponse.json(
        { error: 'This address is already configured for this coin' },
        { status: 409 }
      );
    }

    const setFields: Record<string, unknown> = {
      coin,
      name,
      address,
      network,
      isActive,
      updatedAt: new Date(),
    };
    const update: Record<string, unknown> = { $set: setFields };
    if (label) {
      setFields.label = label;
    } else {
      update.$unset = { label: '' };
    }

    const result = await collection.findOneAndUpdate(
      { _id: objectId },
      update,
      { returnDocument: 'after' }
    );

    if (!result) {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      address: serializeDepositAddress(result as DepositAddress),
    });
  } catch (error) {
    console.error('Admin update deposit address error:', error);
    return NextResponse.json(
      { error: 'Failed to update deposit address' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await authenticateAdmin(request);
    if (auth.error || !auth.db) {
      return NextResponse.json(
        { error: auth.error || 'Authentication failed' },
        { status: auth.status }
      );
    }

    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid address id' }, { status: 400 });
    }

    const result = await auth.db
      .collection(DEPOSIT_ADDRESSES_COLLECTION)
      .deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Admin delete deposit address error:', error);
    return NextResponse.json(
      { error: 'Failed to delete deposit address' },
      { status: 500 }
    );
  }
}

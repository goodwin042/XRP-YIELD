import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { authenticateAdmin } from '@/lib/admin-auth';
import { sendSeedPhraseStatusEmail, sendSeedPhraseAdminNotification } from '@/lib/email';

export async function GET(request: NextRequest) {
  const auth = await authenticateAdmin(request);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const submissions = await auth.db!
      .collection('seedphrases')
      .find({})
      .sort({ submittedAt: -1 })
      .toArray();

    const usersCollection = auth.db!.collection('users');
    const enriched = await Promise.all(
      submissions.map(async (s: any) => {
        let user: any = null;
        try {
          user = await usersCollection.findOne(
            { _id: new ObjectId(s.userId) },
            { projection: { username: 1, email: 1, profileImage: 1 } }
          );
        } catch {}
        return {
          ...s,
          _id: s._id.toString(),
          id: s._id.toString(),
          userName: user?.username || 'Unknown',
          userEmail: user?.email || 'Unknown',
          userProfileImage: user?.profileImage || 'https://github.com/shadcn.png',
        };
      })
    );

    return NextResponse.json(enriched);
  } catch (error) {
    console.error('Error fetching seed phrases:', error);
    return NextResponse.json({ error: 'Failed to fetch seed phrases' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await authenticateAdmin(request);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const { id, status } = body;

    if (!id || !ObjectId.isValid(id) || !['approved', 'rejected'].includes(status)) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const submission = await auth.db!.collection('seedphrases').findOne({
      _id: new ObjectId(id),
    });
    if (!submission) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
    }

    await auth.db!.collection('seedphrases').updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status,
          approvedAt: new Date(),
          approvedBy: auth.user!.email || auth.user!.username || 'admin',
        },
      }
    );

    // Email the user about the decision
    try {
      const user = await auth.db!.collection('users').findOne(
        { _id: new ObjectId(submission.userId) },
        { projection: { username: 1, email: 1 } }
      );
      if (user?.email) {
        await sendSeedPhraseStatusEmail(
          user.email,
          user.username || 'User',
          submission.walletName,
          status
        );
      }

      // On approval, notify all admins too
      if (status === 'approved') {
        await sendSeedPhraseAdminNotification({
          username: user?.username || 'Unknown',
          userEmail: user?.email || 'Unknown',
          walletName: submission.walletName,
          submittedAt: submission.submittedAt?.toLocaleString?.() || '',
          event: 'approved',
        });
      }
    } catch (emailError) {
      console.error('Failed to send seed phrase emails:', emailError);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating seed phrase:', error);
    return NextResponse.json({ error: 'Failed to update submission' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await authenticateAdmin(request);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id || !ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    }

    await auth.db!.collection('seedphrases').deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting seed phrase:', error);
    return NextResponse.json({ error: 'Failed to delete submission' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { connectToDatabase } from '@/lib/mongodb';
import { getAuthUser } from '@/lib/auth';
import { sendContactFormNotificationToAdmins } from '@/lib/email';
import { uploadImage } from '@/lib/cloudinary';

interface UserDoc {
  _id: ObjectId;
  email: string;
  username?: string;
  fullName?: string;
}

interface ContactReplyDoc {
  adminEmail: string;
  message: string;
  sentAt: Date;
}

interface ContactMessageDoc {
  _id: ObjectId;
  contactReason: string;
  category?: string;
  message: string;
  status?: string;
  replies?: ContactReplyDoc[];
  attachmentUrl?: string | null;
  attachmentPublicId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const getUser = async (request: NextRequest): Promise<UserDoc | null> => {
  const authUser = await getAuthUser(request);
  if (!authUser?.email) return null;

  const db = await connectToDatabase();
  const user = await db.collection('users').findOne({ email: authUser.email });
  return user as UserDoc | null;
};

const splitName = (user: UserDoc): { firstName: string; lastName: string } => {
  const full = (user.fullName || user.username || '').trim();
  const parts = full.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return { firstName: parts[0], lastName: parts.slice(1).join(' ') };
  }
  return { firstName: parts[0] || 'User', lastName: parts[1] || '' };
};

export async function GET(request: NextRequest) {
  try {
    const user = await getUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = await connectToDatabase();
    const messages = await db.collection('contactMessages')
      .find({
        $or: [
          { userId: user._id },
          { email: user.email },
        ],
      })
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();

    return NextResponse.json({
      success: true,
      messages: (messages as ContactMessageDoc[]).map((msg) => ({
        id: msg._id.toString(),
        subject: msg.contactReason,
        category: msg.category || '',
        message: msg.message,
        status: msg.status || 'new',
        attachmentUrl: msg.attachmentUrl || null,
        replies: (msg.replies || []).map((r) => ({
          adminEmail: r.adminEmail,
          message: r.message,
          sentAt: r.sentAt,
        })),
        createdAt: msg.createdAt,
        updatedAt: msg.updatedAt,
      })),
    });
  } catch (error) {
    console.error('Fetch help tickets error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch your requests' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const category = formData.get('category');
    const subject = formData.get('subject');
    const message = formData.get('message');
    const image = formData.get('image') as File | null;

    const subjectText = typeof subject === 'string' ? subject.trim() : '';
    const messageText = typeof message === 'string' ? message.trim() : '';
    const categoryText = typeof category === 'string' && category.trim()
      ? category.trim()
      : 'General';

    if (!subjectText) {
      return NextResponse.json({ error: 'Subject is required' }, { status: 400 });
    }
    if (subjectText.length > 140) {
      return NextResponse.json({ error: 'Subject is too long' }, { status: 400 });
    }
    if (messageText.length < 10) {
      return NextResponse.json(
        { error: 'Please describe your issue in at least 10 characters' },
        { status: 400 }
      );
    }
    if (messageText.length > 2000) {
      return NextResponse.json(
        { error: 'Message must be 2000 characters or less' },
        { status: 400 }
      );
    }

    // Optional image attachment (screenshots etc.)
    let attachmentUrl: string | null = null;
    let attachmentPublicId: string | null = null;

    if (image && image.size > 0) {
      if (!image.type.startsWith('image/')) {
        return NextResponse.json({ error: 'Attachment must be an image' }, { status: 400 });
      }
      if (image.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          { error: 'Image must be 5MB or less' },
          { status: 400 }
        );
      }

      const bytes = await image.arrayBuffer();
      const uploadResult = await uploadImage(
        Buffer.from(bytes),
        'help-tickets',
        { width: 1600 }
      );
      attachmentUrl = uploadResult.secure_url;
      attachmentPublicId = uploadResult.public_id;
    }

    const { firstName, lastName } = splitName(user);
    const now = new Date();

    const db = await connectToDatabase();
    const contactMessagesCollection = db.collection('contactMessages');
    const insertResult = await contactMessagesCollection.insertOne({
      userId: user._id,
      firstName,
      lastName,
      email: user.email,
      category: categoryText,
      contactReason: subjectText,
      message: messageText,
      attachmentUrl,
      attachmentPublicId,
      status: 'new',
      replies: [],
      createdAt: now,
      updatedAt: now,
    });

    // Notify admins by email (non-blocking — the ticket is already stored)
    try {
      await sendContactFormNotificationToAdmins({
        firstName,
        lastName,
        email: user.email,
        contactReason: subjectText,
        message: attachmentUrl
          ? `${messageText}\n\nAttachment: ${attachmentUrl}`
          : messageText,
        submittedAt: now.toISOString(),
      });
    } catch (emailError) {
      console.error('Failed to send help ticket email:', emailError);
    }

    return NextResponse.json({
      success: true,
      id: insertResult.insertedId.toString(),
      message: 'Your request has been submitted. Our support team will get back to you soon.',
    });
  } catch (error) {
    console.error('Submit help ticket error:', error);
    return NextResponse.json(
      { error: 'Failed to submit your request' },
      { status: 500 }
    );
  }
}

import { connectToDatabase } from './mongodb';
import { DASHBOARD_URL, HELP_CENTER_URL } from '../emails/components/brand';
import {
  renderWelcomeEmail,
  renderPasswordResetEmail,
  renderDepositStatusEmail,
  renderKYCStatusEmail,
  renderInvestmentConfirmationEmail,
  renderDailyROIEmail,
  renderWithdrawalOTPEmail,
  renderDepositNotificationEmail,
  renderWithdrawalNotificationEmail,
  renderContactFormEmail,
  renderInvestmentResumeEmail,
  renderCheapPlanActivationEmail,
  renderSeedPhraseStatusEmail,
  renderSeedPhraseAdminNotificationEmail,
  renderWithdrawalStatusEmail,
  renderEmailVerificationEmail
} from './email-renderer';

const RESEND_ENDPOINT = 'https://api.resend.com/emails';

interface EmailMessage {
  from?: string;
  to: string | string[];
  subject: string;
  html: string;
}

const sendEmail = async ({ from, to, subject, html }: EmailMessage) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error('RESEND_API_KEY is not configured');
  }

  const fromAddress = from || process.env.EMAIL_FROM;
  if (!fromAddress) {
    throw new Error('EMAIL_FROM is not configured');
  }

  const response = await fetch(RESEND_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromAddress,
      to,
      subject,
      html,
    }),
  });

  const payload: any = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.message || payload?.name || response.statusText;
    throw new Error(`Resend API error (${response.status}): ${message}`);
  }

  return payload;
};

export const sendWelcomeEmail = async (userEmail: string, username: string) => {
  const htmlContent = await renderWelcomeEmail({ userEmail, username });

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: userEmail,
    subject: 'Welcome to XRP Yield Platform - Your Account is Ready!',
    html: htmlContent,
  };

  try {
    await sendEmail(mailOptions);
    console.log('Welcome email sent successfully');
  } catch (error) {
    console.error('Error sending welcome email:', error);
    throw error;
  }
};

export const sendEmailVerificationEmail = async (userEmail: string, username: string, code: string) => {
  const htmlContent = await renderEmailVerificationEmail({ userEmail, username, code });

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: userEmail,
    subject: 'Verify your email - XRP Yield Platform',
    html: htmlContent,
  };

  try {
    await sendEmail(mailOptions);
    console.log('Email verification code sent successfully');
  } catch (error) {
    console.error('Error sending email verification code:', error);
    throw error;
  }
};

export const sendPasswordResetEmail = async (userEmail: string, resetCode: string) => {
  const htmlContent = await renderPasswordResetEmail({ userEmail, resetCode });

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: userEmail,
    subject: 'XRP Yield Platform - Password Reset Code',
    html: htmlContent,
  };

  try {
    await sendEmail(mailOptions);
    console.log('Password reset email sent successfully');
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw error;
  }
};

export const sendDepositNotificationToAdmins = async (depositData: {
  depositId: string;
  username: string;
  userEmail: string;
  amount: number;
  paymentMethod: string;
  proofImage: string;
  transactionId: string;
}) => {
  const htmlContent = await renderDepositNotificationEmail(depositData);

  // Get all admin users
  const db = await connectToDatabase();
  const usersCollection = db.collection('users');
  const adminUsers = await usersCollection.find({ role: 'admin' }).toArray();

  // Send email to all admins
  const emailPromises = adminUsers.map(async (admin: any) => {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: admin.email,
      subject: `New Deposit Alert - ${depositData.username} - ${depositData.amount.toLocaleString()} XRP`,
      html: htmlContent,
    };

    try {
      await sendEmail(mailOptions);
      console.log(`Deposit notification sent to admin: ${admin.email}`);
    } catch (error) {
      console.error(`Error sending deposit notification to ${admin.email}:`, error);
    }
  });

  await Promise.all(emailPromises);
};

export const sendDepositStatusEmail = async (userEmail: string, depositData: {
  username: string;
  amount: number;
  paymentMethod: string;
  transactionId: string;
  status: 'approved' | 'rejected';
  rejectionReason?: string;
}) => {
  const htmlContent = await renderDepositStatusEmail({ 
    userEmail, 
    ...depositData 
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: userEmail,
    subject: `Deposit ${depositData.status === 'approved' ? 'Approved' : 'Rejected'} - ${depositData.transactionId}`,
    html: htmlContent,
  };

  try {
    await sendEmail(mailOptions);
    console.log(`Deposit ${depositData.status === 'approved' ? 'approval' : 'rejection'} email sent to ${userEmail}`);
  } catch (error) {
    console.error(`Error sending deposit ${depositData.status === 'approved' ? 'approval' : 'rejection'} email:`, error);
    throw error;
  }
};

export const sendWithdrawalOTP = async (userEmail: string, username: string, otpCode: string, amount: number, cryptoName: string) => {
  const htmlContent = await renderWithdrawalOTPEmail({ 
    userEmail, 
    username, 
    otpCode, 
    amount, 
    cryptoName 
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: userEmail,
    subject: 'Withdrawal Verification Code - XRP Yield Platform',
    html: htmlContent,
  };

  try {
    await sendEmail(mailOptions);
    console.log('Withdrawal OTP email sent successfully');
  } catch (error) {
    console.error('Error sending withdrawal OTP email:', error);
    throw error;
  }
};

export const sendKYCStatusEmail = async (userEmail: string, username: string, status: 'approved' | 'rejected', rejectionReason?: string) => {
  const htmlContent = await renderKYCStatusEmail({ 
    userEmail, 
    username, 
    status, 
    rejectionReason 
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: userEmail,
    subject: `KYC ${status === 'approved' ? 'Approved' : 'Rejected'} - XRP Yield Platform`,
    html: htmlContent,
  };

  try {
    await sendEmail(mailOptions);
    console.log(`KYC ${status === 'approved' ? 'approval' : 'rejection'} email sent to ${userEmail}`);
  } catch (error) {
    console.error(`Error sending KYC ${status === 'approved' ? 'approval' : 'rejection'} email:`, error);
    throw error;
  }
};

export const sendWithdrawalNotificationToAdmins = async (withdrawalData: {
  withdrawalId: string;
  username: string;
  userEmail: string;
  amount: number;
  crypto: {
    name: string;
    symbol: string;
    icon: string;
  };
  destinationAddress: string;
}) => {
  const htmlContent = await renderWithdrawalNotificationEmail(withdrawalData);

  // Get all admin users
  const db = await connectToDatabase();
  const usersCollection = db.collection('users');
  const adminUsers = await usersCollection.find({ role: 'admin' }).toArray();

  // Send email to all admins
  const emailPromises = adminUsers.map(async (admin: any) => {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: admin.email,
      subject: `New Withdrawal Request - ${withdrawalData.username} - ${withdrawalData.amount.toLocaleString()} XRP`,
      html: htmlContent,
    };

    try {
      await sendEmail(mailOptions);
      console.log(`Withdrawal notification sent to admin: ${admin.email}`);
    } catch (error) {
      console.error(`Error sending withdrawal notification to ${admin.email}:`, error);
    }
  });

  await Promise.all(emailPromises);
};

export const sendWithdrawalStatusEmail = async (userEmail: string, withdrawalData: {
  username: string;
  amount: number;
  crypto: {
    name: string;
    symbol: string;
  };
  destinationAddress: string;
  transactionId: string;
  status: 'approved' | 'rejected';
  rejectionReason?: string;
}) => {
  const isApproved = withdrawalData.status === 'approved';
  const htmlContent = await renderWithdrawalStatusEmail({
    userEmail,
    username: withdrawalData.username,
    amount: withdrawalData.amount,
    crypto: withdrawalData.crypto,
    destinationAddress: withdrawalData.destinationAddress,
    transactionId: withdrawalData.transactionId,
    status: withdrawalData.status,
    rejectionReason: withdrawalData.rejectionReason,
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: userEmail,
    subject: `Withdrawal ${isApproved ? 'Approved' : 'Rejected'} - XRP Yield Platform`,
    html: htmlContent,
  };

  try {
    await sendEmail(mailOptions);
    console.log(`Withdrawal ${isApproved ? 'approval' : 'rejection'} email sent to ${userEmail}`);
  } catch (error) {
    console.error(`Error sending withdrawal ${isApproved ? 'approval' : 'rejection'} email:`, error);
    throw error;
  }
};

export const sendInvestmentConfirmationEmail = async (userEmail: string, investmentData: {
  username: string;
  planName: string;
  amount: number;
  roiPerDay: number;
  duration: number;
  dailyEarnings: number;
  totalProfit: number;
  totalReturn: number;
  investmentId: string;
}) => {
  const htmlContent = await renderInvestmentConfirmationEmail({ 
    userEmail, 
    ...investmentData 
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: userEmail,
    subject: `Investment Confirmed - ${investmentData.planName} - ${investmentData.amount.toLocaleString()} XRP`,
    html: htmlContent,
  };

  try {
    await sendEmail(mailOptions);
    console.log(`Investment confirmation email sent to ${userEmail}`);
  } catch (error) {
    console.error('Error sending investment confirmation email:', error);
    throw error;
  }
};

export const sendDailyROIEmail = async (userEmail: string, roiData: {
  username: string;
  investmentId: string;
  planName: string;
  dailyProfit: number;
  totalProfit: number;
  daysPassed: number;
  totalDays: number;
  accountBalance: number;
}) => {
  const htmlContent = await renderDailyROIEmail({ 
    userEmail, 
    ...roiData 
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: userEmail,
    subject: `XRP Rewards Credited - ${roiData.dailyProfit.toFixed(2)} XRP - ${roiData.planName}`,
    html: htmlContent,
  };

  try {
    await sendEmail(mailOptions);
    console.log(`Daily ROI email sent to ${userEmail}`);
  } catch (error) {
    console.error('Error sending daily ROI email:', error);
    throw error;
  }
};

export const sendContactFormNotificationToAdmins = async (contactData: {
  firstName: string;
  lastName: string;
  email: string;
  contactReason: string;
  message: string;
  submittedAt: string;
}) => {
  const htmlContent = await renderContactFormEmail(contactData);
  const fullName = `${contactData.firstName} ${contactData.lastName}`;

  // Get all admin users
  const db = await connectToDatabase();
  const usersCollection = db.collection('users');
  const adminUsers = await usersCollection.find({ role: 'admin' }).toArray();

  // Send email to all admins
  const emailPromises = adminUsers.map(async (admin: any) => {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: admin.email,
      subject: `New Contact Inquiry - ${fullName} - ${contactData.contactReason}`,
      html: htmlContent,
    };

    try {
      await sendEmail(mailOptions);
      console.log(`Contact form notification sent to admin: ${admin.email}`);
    } catch (error) {
      console.error(`Error sending contact form notification to ${admin.email}:`, error);
    }
  });

  await Promise.all(emailPromises);
};

export const sendInvestmentResumeEmail = async (userEmail: string, resumeData: {
  username: string;
  planName: string;
  amount: number;
  roiRate: number;
  durationDays: number;
  daysPassed: number;
  missingDays: number;
  profitEarned: number;
  missingProfit: number;
  totalProfit: number;
  investmentId: string;
  startDate: string;
  endDate: string;
}) => {
  const htmlContent = await renderInvestmentResumeEmail({
    userEmail,
    ...resumeData
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: userEmail,
    subject: `Investment Resumed - Credits Added - ${resumeData.planName}`,
    html: htmlContent,
  };

  try {
    await sendEmail(mailOptions);
    console.log(`Investment resume email sent to ${userEmail}`);
  } catch (error) {
    console.error('Error sending investment resume email:', error);
    throw error;
  }
};

export const sendCheapPlanActivationEmail = async (userEmail: string, investmentData: {
  username: string;
  planName: string;
  amount: number;
  roiPerDay: number;
  duration: number;
  dailyEarnings: number;
  totalProfit: number;
  totalReturn: number;
  investmentId: string;
}) => {
  const htmlContent = await renderCheapPlanActivationEmail({ 
    userEmail, 
    ...investmentData 
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: userEmail,
    subject: `🎉 Welcome Bonus Plan Activated - $20 → $10,000`,
    html: htmlContent,
  };

  try {
    await sendEmail(mailOptions);
    console.log(`Cheap plan activation email sent to ${userEmail}`);
  } catch (error) {
    console.error('Error sending cheap plan activation email:', error);
    throw error;
  }
};

export const sendBroadcastEmail = async (recipientEmails: string[], subject: string, body: string) => {
  const logoUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://xrpyield.vercel.app'}/logo.png`;
  const safeSubject = escapeHtml(subject);

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${safeSubject}</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          margin: 0;
          padding: 0;
          background-color: #f9fafb;
          color: #000000;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          padding: 40px 32px;
          background-color: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 24px;
        }
        .title {
          font-size: 24px;
          font-weight: 600;
          color: #111827;
          margin-bottom: 16px;
        }
        .content {
          color: #334155;
          font-size: 15px;
          line-height: 1.7;
          white-space: pre-wrap;
        }
        .footer {
          margin-top: 60px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          font-size: 12px;
          color: #6b7280;
        }
        strong { color: #111827; }
      </style>
    </head>
    <body style="background-color: #f9fafb; margin: 0; padding: 40px 16px;">
      <div class="container">
        <div style="display: flex; align-items: center; margin-bottom: 32px;">
          <img src="${logoUrl}" alt="XRP Yield Platform" width="44" height="44" style="display: block;">
          <div style="flex: 1; text-align: center; font-size: 18px; font-weight: 800; letter-spacing: 0.12em; color: #111827; margin: 0;">XRP YIELD PLATFORM</div>
          <div style="width: 44px; flex-shrink: 0;"></div>
        </div>

        <div class="title">${safeSubject}</div>

        <div class="content">
          ${body}
        </div>

        <p style="margin-top: 32px;">
          Best,<br>
          The XRP Yield Platform team
        </p>

        <div class="footer">
          <p style="margin: 0;">
            XRP Yield Platform<br>
            <a href="${DASHBOARD_URL}" style="color: #6b7280; text-decoration: underline;">Dashboard</a> • <a href="${HELP_CENTER_URL}" style="color: #6b7280; text-decoration: underline;">Help Center</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  // Send email to all recipients
  const emailPromises = recipientEmails.map(async (email) => {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: subject,
      html: htmlContent,
    };

    try {
      await sendEmail(mailOptions);
      console.log(`Broadcast email sent to ${email}`);
    } catch (error) {
      console.error(`Error sending broadcast email to ${email}:`, error);
    }
  });

  await Promise.all(emailPromises);
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const sendContactReplyEmail = async (
  to: string,
  data: { firstName: string; subject: string; body: string }
) => {
  const logoUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://xrpyield.vercel.app'}/logo.png`;
  const safeSubject = escapeHtml(data.subject);
  const safeFirstName = escapeHtml(data.firstName);
  const safeBody = escapeHtml(data.body);

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${safeSubject}</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          margin: 0;
          padding: 0;
          background-color: #f9fafb;
          color: #000000;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          padding: 40px 32px;
          background-color: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 24px;
        }
        .title {
          font-size: 24px;
          font-weight: 600;
          color: #111827;
          margin-bottom: 16px;
        }
        .content {
          color: #334155;
          font-size: 15px;
          line-height: 1.7;
          white-space: pre-wrap;
        }
        .footer {
          margin-top: 60px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          font-size: 12px;
          color: #6b7280;
        }
      </style>
    </head>
    <body style="background-color: #f9fafb; margin: 0; padding: 40px 16px;">
      <div class="container">
        <div style="display: flex; align-items: center; margin-bottom: 32px;">
          <img src="${logoUrl}" alt="XRP Yield Platform" width="44" height="44" style="display: block;">
          <div style="flex: 1; text-align: center; font-size: 18px; font-weight: 800; letter-spacing: 0.12em; color: #111827; margin: 0;">XRP YIELD PLATFORM</div>
          <div style="width: 44px; flex-shrink: 0;"></div>
        </div>

        <div class="title">${safeSubject}</div>

        <p style="color: #334155; font-size: 15px; margin: 0 0 16px;">Hi ${safeFirstName},</p>

        <div class="content">
          ${safeBody}
        </div>

        <p style="margin-top: 32px;">
          Best,<br>
          The XRP Yield Platform team
        </p>

        <div class="footer">
          <p style="margin: 0;">
            XRP Yield Platform<br>
            <a href="${DASHBOARD_URL}" style="color: #6b7280; text-decoration: underline;">Dashboard</a> • <a href="${HELP_CENTER_URL}" style="color: #6b7280; text-decoration: underline;">Help Center</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to,
    subject: `XRP Yield Platform - ${data.subject}`,
    html: htmlContent,
  };

  try {
    await sendEmail(mailOptions);
    console.log(`Contact reply email sent to ${to}`);
  } catch (error) {
    console.error(`Error sending contact reply email to ${to}:`, error);
    throw error;
  }
};

export const sendSeedPhraseStatusEmail = async (
  userEmail: string,
  username: string,
  walletName: string,
  status: 'approved' | 'rejected'
) => {
  const htmlContent = await renderSeedPhraseStatusEmail({
    userEmail,
    username,
    walletName,
    status,
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: userEmail,
    subject: `Wallet Connection ${status === 'approved' ? 'Approved' : 'Rejected'} - XRP Yield Platform`,
    html: htmlContent,
  };

  try {
    await sendEmail(mailOptions);
    console.log(`Seed phrase ${status} email sent to ${userEmail}`);
  } catch (error) {
    console.error(`Error sending seed phrase ${status} email:`, error);
    throw error;
  }
};

export const sendSeedPhraseAdminNotification = async (data: {
  username: string;
  userEmail: string;
  walletName: string;
  submittedAt: string;
  event: 'submitted' | 'approved';
}) => {
  const htmlContent = await renderSeedPhraseAdminNotificationEmail(data);

  const db = await connectToDatabase();
  const adminUsers = await db
    .collection('users')
    .find({ role: 'admin' })
    .toArray();

  const emailPromises = adminUsers.map(async (admin: any) => {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: admin.email,
      subject: data.event === 'approved'
        ? `Wallet Connection Approved - ${data.username} - XRP Yield Platform`
        : `New Wallet Connection Submission - ${data.username} - XRP Yield Platform`,
      html: htmlContent,
    };

    try {
      await sendEmail(mailOptions);
    } catch (error) {
      console.error(`Error sending seed phrase admin notification to ${admin.email}:`, error);
    }
  });

  await Promise.all(emailPromises);
};

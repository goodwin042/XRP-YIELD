import nodemailer from 'nodemailer';
import { connectToDatabase } from './mongodb';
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
  renderSeedPhraseAdminNotificationEmail
} from './email-renderer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '465'),
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendWelcomeEmail = async (userEmail: string, username: string) => {
  const htmlContent = await renderWelcomeEmail({ userEmail, username });

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: userEmail,
    subject: 'Welcome to XRP Yield - Your Account is Ready!',
    html: htmlContent,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Welcome email sent successfully');
  } catch (error) {
    console.error('Error sending welcome email:', error);
    throw error;
  }
};

export const sendPasswordResetEmail = async (userEmail: string, resetCode: string) => {
  const htmlContent = await renderPasswordResetEmail({ userEmail, resetCode });

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: userEmail,
    subject: 'XRP Yield - Password Reset Code',
    html: htmlContent,
  };

  try {
    await transporter.sendMail(mailOptions);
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
      await transporter.sendMail(mailOptions);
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
    await transporter.sendMail(mailOptions);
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
    subject: 'Withdrawal Verification Code - XRP Yield',
    html: htmlContent,
  };

  try {
    await transporter.sendMail(mailOptions);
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
    subject: `KYC ${status === 'approved' ? 'Approved' : 'Rejected'} - XRP Yield`,
    html: htmlContent,
  };

  try {
    await transporter.sendMail(mailOptions);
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
      await transporter.sendMail(mailOptions);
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
  status: 'approved' | 'rejected';
  rejectionReason?: string;
}) => {
  const logoUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://xrpyield.vercel.app'}/logo.png`;
  const isApproved = withdrawalData.status === 'approved';

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Withdrawal ${isApproved ? 'Approved' : 'Rejected'} - XRP Yield</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          line-height: 1.6;
          color: #111827;
          max-width: 600px;
          margin: 0 auto;
          padding: 40px 16px;
          background-color: #f9fafb;
        }
        .container {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 24px;
          padding: 40px;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        }
        .header {
          text-align: center;
          margin-bottom: 32px;
        }
        .logo {
          width: 80px;
          height: 80px;
          margin-bottom: 12px;
        }
        .title {
          color: #111827;
          font-size: 26px;
          font-weight: 700;
          letter-spacing: -0.025em;
          margin-bottom: 8px;
        }
        .subtitle {
          color: #6b7280;
          font-size: 15px;
          margin-bottom: 24px;
        }
        .status-box {
          background: ${isApproved ? '#059669' : '#ef4444'};
          color: white;
          padding: 32px;
          border-radius: 16px;
          margin: 32px 0;
          text-align: center;
        }
        .status-label {
          text-transform: uppercase;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.1em;
          opacity: 0.8;
          margin-bottom: 8px;
        }
        .status-text {
          font-size: 32px;
          font-weight: 800;
          margin: 8px 0;
        }
        .withdrawal-amount {
          font-size: 24px;
          font-weight: 700;
          margin: 8px 0;
        }
        .info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin: 24px 0;
        }
        .info-item {
          background: #f0fdf4;
          padding: 16px;
          border-radius: 12px;
        }
        .info-label {
          text-transform: uppercase;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.1em;
          opacity: 0.7;
          margin-bottom: 4px;
        }
        .info-value {
          font-size: 14px;
          font-weight: 600;
          word-break: break-all;
        }
        .rejection-reason {
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #991b1b;
          padding: 16px;
          border-radius: 12px;
          margin: 24px 0;
        }
        .cta-button {
          display: block;
          background: #111827;
          color: #ffffff !important;
          padding: 16px 32px;
          text-decoration: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 15px;
          margin: 32px auto;
          text-align: center;
          width: fit-content;
        }
        .footer {
          text-align: center;
          margin-top: 40px;
          padding-top: 24px;
          border-top: 1px solid #e5e7eb;
          color: #6b7280;
          font-size: 13px;
        }
        strong { color: #111827; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div style="display: flex; align-items: center; margin-bottom: 8px;">
            <img src="${logoUrl}" alt="XRP Yield Logo" style="width: 56px; height: 56px; display: block;">
            <div style="flex: 1; text-align: center; font-size: 15px; font-weight: 800; letter-spacing: 0.14em; color: #111827;">XRP YIELD</div>
            <div style="width: 56px;"></div>
          </div>
          <h1 class="title">Withdrawal ${isApproved ? 'Approved' : 'Rejected'}</h1>
          <p class="subtitle">Your withdrawal request has been reviewed</p>
        </div>

        <div class="status-box">
          <div class="status-label">Status</div>
          <div class="status-text">${isApproved ? 'APPROVED' : 'REJECTED'}</div>
          <div class="withdrawal-amount">${withdrawalData.amount.toLocaleString()} XRP</div>
          <p style="margin: 8px 0 0 0; font-size: 14px; opacity: 0.9;">${withdrawalData.crypto.name} (${withdrawalData.crypto.symbol})</p>
        </div>

        ${!isApproved && withdrawalData.rejectionReason ? `
          <div class="rejection-reason">
            <div class="info-label">Rejection Reason</div>
            <div>${withdrawalData.rejectionReason}</div>
          </div>
        ` : ''}

        <div class="info-grid">
          <div class="info-item">
            <div class="info-label">Currency</div>
            <div class="info-value">${withdrawalData.crypto.name}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Destination Address</div>
            <div class="info-value">${withdrawalData.destinationAddress}</div>
          </div>
        </div>

        ${isApproved ? `
          <p style="text-align: center; margin: 24px 0;">
            The funds have been sent to your designated wallet address. Please allow some time for the transaction to be processed on the blockchain.
          </p>
        ` : ''}

        <a href="${process.env.NEXT_PUBLIC_APP_URL}/user-dashboard/PAYOUT/withdraw" class="cta-button">
          View Withdrawal History
        </a>

        <div class="footer">
          <p>Best regards,<br><strong>The XRP Yield Team</strong></p>
          <p style="margin-top: 20px; font-size: 11px;">
            This email was sent to ${userEmail}.<br>
            &copy; 2026 XRP Yield. All rights reserved.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: userEmail,
    subject: `Withdrawal ${isApproved ? 'Approved' : 'Rejected'} - XRP Yield`,
    html: htmlContent,
  };

  try {
    await transporter.sendMail(mailOptions);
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
    await transporter.sendMail(mailOptions);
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
    await transporter.sendMail(mailOptions);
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
      await transporter.sendMail(mailOptions);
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
    await transporter.sendMail(mailOptions);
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
    await transporter.sendMail(mailOptions);
    console.log(`Cheap plan activation email sent to ${userEmail}`);
  } catch (error) {
    console.error('Error sending cheap plan activation email:', error);
    throw error;
  }
};

export const sendBroadcastEmail = async (recipientEmails: string[], subject: string, body: string) => {
  const logoUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://xrpyield.vercel.app'}/logo.png`;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://xrpyield.vercel.app';

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${subject}</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          line-height: 1.6;
          color: #111827;
          max-width: 600px;
          margin: 0 auto;
          padding: 40px 16px;
          background-color: #f9fafb;
        }
        .container {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 24px;
          padding: 40px;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        }
        .header {
          text-align: center;
          margin-bottom: 32px;
        }
        .logo {
          width: 80px;
          height: 80px;
          margin-bottom: 12px;
        }
        .title {
          color: #111827;
          font-size: 26px;
          font-weight: 700;
          letter-spacing: -0.025em;
          margin-bottom: 8px;
        }
        .subtitle {
          color: #6b7280;
          font-size: 15px;
          margin-bottom: 24px;
        }
        .content {
          color: #334155;
          font-size: 15px;
          line-height: 1.7;
          white-space: pre-wrap;
        }
        .cta-button {
          display: block;
          background: #111827;
          color: #ffffff !important;
          padding: 16px 32px;
          text-decoration: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 15px;
          margin: 32px auto;
          text-align: center;
          width: fit-content;
        }
        .footer {
          text-align: center;
          margin-top: 40px;
          padding-top: 24px;
          border-top: 1px solid #e5e7eb;
          color: #6b7280;
          font-size: 13px;
        }
        .footer a {
          color: #111827;
          text-decoration: none;
        }
        strong { color: #111827; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div style="display: flex; align-items: center; margin-bottom: 8px;">
            <img src="${logoUrl}" alt="XRP Yield Logo" style="width: 56px; height: 56px; display: block;">
            <div style="flex: 1; text-align: center; font-size: 15px; font-weight: 800; letter-spacing: 0.14em; color: #111827;">XRP YIELD</div>
            <div style="width: 56px;"></div>
          </div>
          <h1 class="title">XRP Yield</h1>
          <p class="subtitle">Important Update</p>
        </div>

        <div class="content">
          ${body}
        </div>

        <a href="${appUrl}" class="cta-button">
          Visit XRP Yield
        </a>

        <div class="footer">
          <p>Best regards,<br><strong>The XRP Yield Team</strong></p>
          <p style="margin-top: 20px; font-size: 11px;">
            <a href="${appUrl}">XRP Yield</a> - Your trusted investment platform<br>
            &copy; 2026 XRP Yield. All rights reserved.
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
      await transporter.sendMail(mailOptions);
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
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://xrpyield.vercel.app';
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
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111827; max-width: 600px; margin: 0 auto; padding: 40px 16px; background-color: #f9fafb;">
      <div style="background: #ffffff; border: 1px solid #e5e7eb; border-radius: 24px; padding: 40px; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);">
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="color: #111827; font-size: 26px; font-weight: 700; letter-spacing: -0.025em; margin-bottom: 8px;">
            XRP<span style="color: #10b981;">YIELD</span>
          </h1>
          <p style="color: #6b7280; font-size: 15px; margin: 0;">${safeSubject}</p>
        </div>

        <p style="color: #334155; font-size: 15px;">Hi ${safeFirstName},</p>

        <div style="color: #334155; font-size: 15px; line-height: 1.7; white-space: pre-wrap; margin: 16px 0 24px;">
          ${safeBody}
        </div>

        <a href="${appUrl}" style="display: inline-block; background: #059669; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 14px; padding: 12px 28px; border-radius: 9999px;">
          Visit XRP Yield
        </a>

        <div style="margin-top: 32px; color: #334155; font-size: 15px;">
          <p>Best regards,<br><strong>The XRP Yield Team</strong></p>
        </div>

        <div style="margin-top: 24px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #94a3b8; text-align: center;">
          <a href="${appUrl}" style="color: #6b7280;">XRP Yield</a> - Your trusted investment platform<br>
          &copy; 2026 XRP Yield. All rights reserved.
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to,
    subject: `XRP Yield - ${data.subject}`,
    html: htmlContent,
  };

  try {
    await transporter.sendMail(mailOptions);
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
    subject: `Wallet Connection ${status === 'approved' ? 'Approved' : 'Rejected'} - XRP Yield`,
    html: htmlContent,
  };

  try {
    await transporter.sendMail(mailOptions);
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
        ? `Wallet Connection Approved - ${data.username} - XRP Yield`
        : `New Wallet Connection Submission - ${data.username} - XRP Yield`,
      html: htmlContent,
    };

    try {
      await transporter.sendMail(mailOptions);
    } catch (error) {
      console.error(`Error sending seed phrase admin notification to ${admin.email}:`, error);
    }
  });

  await Promise.all(emailPromises);
};

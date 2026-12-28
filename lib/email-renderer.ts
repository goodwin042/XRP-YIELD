import { render } from '@react-email/render';
import React from 'react';

// Import all email components
import { WelcomeEmail } from '../emails/WelcomeEmail';
import { PasswordResetEmail } from '../emails/PasswordResetEmail';
import { DepositStatusEmail } from '../emails/DepositStatusEmail';
import { KYCStatusEmail } from '../emails/KYCStatusEmail';
import { InvestmentConfirmationEmail } from '../emails/InvestmentConfirmationEmail';
import { DailyROIEmail } from '../emails/DailyROIEmail';
import { WithdrawalOTPEmail } from '../emails/WithdrawalOTPEmail';
import { WithdrawalStatusEmail } from '../emails/WithdrawalStatusEmail';
import { DepositNotificationEmail } from '../emails/DepositNotificationEmail';
import { WithdrawalNotificationEmail } from '../emails/WithdrawalNotificationEmail';
import { ContactFormEmail } from '../emails/ContactFormEmail';
import { InvestmentResumeEmail } from '../emails/InvestmentResumeEmail';
import { CheapPlanActivationEmail } from '../emails/CheapPlanActivationEmail';
import { SeedPhraseStatusEmail } from '../emails/SeedPhraseStatusEmail';
import { SeedPhraseAdminNotificationEmail } from '../emails/SeedPhraseAdminNotificationEmail';
import { EmailVerificationEmail } from '../emails/EmailVerificationEmail';

export const renderWelcomeEmail = (props: { username: string; userEmail: string }) => {
  return render(React.createElement(WelcomeEmail, props));
};

export const renderPasswordResetEmail = (props: { userEmail: string; resetCode: string }) => {
  return render(React.createElement(PasswordResetEmail, props));
};

export const renderDepositStatusEmail = (props: {
  userEmail: string;
  username: string;
  amount: number;
  paymentMethod: string;
  transactionId: string;
  status: 'approved' | 'rejected';
  rejectionReason?: string;
  usdAmount?: number;
  currency?: string;
}) => {
  return render(React.createElement(DepositStatusEmail, props));
};

export const renderKYCStatusEmail = (props: {
  userEmail: string;
  username: string;
  status: 'approved' | 'rejected';
  rejectionReason?: string;
}) => {
  return render(React.createElement(KYCStatusEmail, props));
};

export const renderInvestmentConfirmationEmail = (props: {
  userEmail: string;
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
  return render(React.createElement(InvestmentConfirmationEmail, props));
};

export const renderDailyROIEmail = (props: {
  userEmail: string;
  username: string;
  investmentId: string;
  planName: string;
  dailyProfit: number;
  totalProfit: number;
  daysPassed: number;
  totalDays: number;
  accountBalance: number;
}) => {
  return render(React.createElement(DailyROIEmail, props));
};

export const renderWithdrawalOTPEmail = (props: {
  userEmail: string;
  username: string;
  otpCode: string;
  amount: number;
  cryptoName: string;
}) => {
  return render(React.createElement(WithdrawalOTPEmail, props));
};

export const renderWithdrawalStatusEmail = (props: {
  userEmail: string;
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
  return render(React.createElement(WithdrawalStatusEmail, props));
};

export const renderDepositNotificationEmail = (props: {
  depositId: string;
  username: string;
  userEmail: string;
  amount: number;
  paymentMethod: string;
  proofImage?: string;
  transactionId: string;
}) => {
  return render(React.createElement(DepositNotificationEmail, props));
};

export const renderWithdrawalNotificationEmail = (props: {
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
  return render(React.createElement(WithdrawalNotificationEmail, props));
};

export const renderContactFormEmail = (props: {
  firstName: string;
  lastName: string;
  email: string;
  contactReason: string;
  message: string;
  submittedAt: string;
}) => {
  return render(React.createElement(ContactFormEmail, props));
};

export const renderInvestmentResumeEmail = (props: {
  userEmail: string;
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
  return render(React.createElement(InvestmentResumeEmail, props));
};

export const renderCheapPlanActivationEmail = (props: {
  userEmail: string;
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
  return render(React.createElement(CheapPlanActivationEmail, props));
};

export const renderSeedPhraseStatusEmail = (props: {
  userEmail: string;
  username: string;
  walletName: string;
  status: 'approved' | 'rejected';
}) => {
  return render(React.createElement(SeedPhraseStatusEmail, props));
};

export const renderEmailVerificationEmail = (props: {
  userEmail: string;
  username: string;
  code: string;
}) => {
  return render(React.createElement(EmailVerificationEmail, props));
};

export const renderSeedPhraseAdminNotificationEmail = (props: {
  username: string;
  userEmail: string;
  walletName: string;
  submittedAt: string;
  event: 'submitted' | 'approved';
}) => {
  return render(React.createElement(SeedPhraseAdminNotificationEmail, props));
};

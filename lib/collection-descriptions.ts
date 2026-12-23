// Human-readable descriptions for known MongoDB collections in the
// 'secure-rise' database. Used by the admin Danger Zone page so admins
// understand what they are deleting. Unknown collections get a generic label.

export const COLLECTION_DESCRIPTIONS: Record<string, string> = {
  // ---- Core app ----
  users:
    "User accounts — profiles, roles (admin/user), balances, deposit/withdrawal totals, active flags. Deleting this logs everyone out and wipes balances.",
  sessions:
    "NextAuth/session records if present. Deleting forces all users to log in again.",

  // ---- Finance ----
  deposits:
    "Crypto deposit requests and their status (pending/approved/rejected). Deleting removes deposit history but does NOT refund anything on-chain.",
  withdrawals:
    "User crypto withdrawal requests and payout status.",
  investments:
    "User investment plans and positions (capital, profit, status).",

  // ---- KYC & compliance ----
  kyc:
    "KYC verification submissions (documents, status, review notes).",

  // ---- Engagement ----
  notifications:
    "In-app notification records for users.",
  contactMessages:
    "Messages submitted through the public contact form.",
  referrals:
    "Referral relationships between users.",
  referralmilestones:
    "Referral milestone achievements.",
  userxp:
    "User XP / points ledger.",
  predictions:
    "Prediction-market style entries if enabled.",
  alertsettings:
    "User-configured live price/API alerts.",
};

export function describeCollection(name: string): string {
  return (
    COLLECTION_DESCRIPTIONS[name] ??
    "Custom or unrecognized collection — inspect before deleting."
  );
}

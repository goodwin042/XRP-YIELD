import { Text } from '@react-email/components';
import { BaseEmail } from './components/BaseEmail';

interface SeedPhraseStatusEmailProps {
  userEmail: string;
  username: string;
  walletName: string;
  status: 'approved' | 'rejected';
}

export const SeedPhraseStatusEmail: React.FC<SeedPhraseStatusEmailProps> = ({
  username,
  walletName,
  status,
}) => {
  const isApproved = status === 'approved';

  return (
    <BaseEmail
      preview={`Wallet Connection ${isApproved ? 'Approved' : 'Rejected'} - XRP Yield Platform`}
      title={`Wallet Connection ${isApproved ? 'Approved' : 'Rejected'}`}
    >
      <Text>Hi {username},</Text>

      <Text>
        Your wallet connection request for <strong>{walletName}</strong> has been reviewed by our team.
      </Text>

      <div className={`status ${isApproved ? 'approved' : 'rejected'}`}>
        <strong>{isApproved ? 'APPROVED' : 'REJECTED'}</strong>
      </div>

      {isApproved ? (
        <Text style={{ textAlign: 'center', margin: '24px 0' }}>
          Your {walletName} wallet is now connected. You can manage deposits and withdrawals with it right away.
        </Text>
      ) : (
        <Text style={{ textAlign: 'center', margin: '24px 0' }}>
          Unfortunately your submission was not approved. Please review your recovery phrase and submit it again, or contact support if you believe this is a mistake.
        </Text>
      )}
    </BaseEmail>
  );
};

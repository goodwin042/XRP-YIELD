import { Text } from '@react-email/components';
import { BaseEmail } from './components/BaseEmail';

interface SeedPhraseAdminNotificationEmailProps {
  username: string;
  userEmail: string;
  walletName: string;
  submittedAt: string;
  event: 'submitted' | 'approved';
}

export const SeedPhraseAdminNotificationEmail: React.FC<SeedPhraseAdminNotificationEmailProps> = ({
  username,
  userEmail,
  walletName,
  submittedAt,
  event,
}) => {
  const isApproval = event === 'approved';

  return (
    <BaseEmail
      preview={isApproval ? 'Wallet Connection Approved' : 'New Wallet Connection Submission'}
      title={isApproval ? 'Wallet Connection Approved' : 'New Wallet Connection Submission'}
    >
      <Text>
        {isApproval
          ? 'A wallet connection submission has been approved.'
          : 'A user has submitted a new wallet connection request that needs review.'}
      </Text>

      <div className="box">
        <strong>User:</strong> {username}<br />
        <strong>Email:</strong> {userEmail}<br />
        <strong>Wallet:</strong> {walletName}<br />
        <strong>Submitted:</strong> {submittedAt}
      </div>

      {!isApproval && (
        <Text>
          Please review it in the admin dashboard under <strong>Seed Phrases</strong>.
        </Text>
      )}
    </BaseEmail>
  );
};

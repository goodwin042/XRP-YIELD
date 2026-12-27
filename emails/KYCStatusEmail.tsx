import { Text } from '@react-email/components';
import { BaseEmail } from './components/BaseEmail';

interface KYCStatusEmailProps {
  userEmail: string;
  username: string;
  status: 'approved' | 'rejected';
  rejectionReason?: string;
}

export const KYCStatusEmail: React.FC<KYCStatusEmailProps> = ({
  username,
  status,
  rejectionReason
}) => {
  const isApproved = status === 'approved';

  return (
    <BaseEmail preview={`KYC Verification ${isApproved ? 'Approved' : 'Rejected'}`} title={`KYC Verification ${isApproved ? 'Approved' : 'Rejected'}`}>
      <Text>
        Hi {username},
      </Text>

      <Text>
        Your identity verification has been reviewed.
      </Text>

      <div className={`status ${isApproved ? 'approved' : 'rejected'}`}>
        <strong>{isApproved ? 'APPROVED' : 'REJECTED'}</strong>
      </div>

      {isApproved ? (
        <Text style={{ textAlign: 'center', margin: '24px 0' }}>
          Congratulations! Your identity has been verified. You now have full access to all platform features.
        </Text>
      ) : (
        <>
          {rejectionReason && (
            <div className="rejection-reason">
              <Text>
                <strong>Rejection Reason:</strong><br />
                {rejectionReason}
              </Text>
            </div>
          )}
          <Text style={{ textAlign: 'center', margin: '24px 0' }}>
            Please review the feedback above and submit your KYC again with correct information.
          </Text>
        </>
      )}
    </BaseEmail>
  );
};

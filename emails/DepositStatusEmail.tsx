import { Text } from '@react-email/components';
import { BaseEmail } from './components/BaseEmail';

interface DepositStatusEmailProps {
  userEmail: string;
  username: string;
  amount: number;
  paymentMethod: string;
  transactionId: string;
  status: 'approved' | 'rejected';
  rejectionReason?: string;
  usdAmount?: number;
  currency?: string;
}

export const DepositStatusEmail: React.FC<DepositStatusEmailProps> = ({
  username,
  amount,
  paymentMethod,
  transactionId,
  status,
  rejectionReason
}) => {
  const isApproved = status === 'approved';

  return (
    <BaseEmail preview={`Deposit ${isApproved ? 'Approved' : 'Rejected'}`} title={`Deposit ${isApproved ? 'Approved' : 'Rejected'}`}>
      <Text>
        Hi {username},
      </Text>

      <Text>
        Your deposit has been reviewed.
      </Text>

      <div className={`status ${isApproved ? 'approved' : 'rejected'}`}>
        <strong>{isApproved ? 'APPROVED' : 'REJECTED'}</strong>
      </div>

      <div className="amount">
        <strong>{amount.toLocaleString()} XRP</strong>
      </div>

      <Text style={{ textAlign: 'center', margin: '8px 0 0 0', fontSize: '14px', opacity: 0.9 }}>
        {paymentMethod}
      </Text>

      {!isApproved && rejectionReason && (
        <div className="rejection-reason">
          <Text>
            <strong>Rejection Reason:</strong><br />
            {rejectionReason}
          </Text>
        </div>
      )}

      <div className="details">
        <Text>
          Transaction ID: {transactionId}<br />
          Payment Method: <strong>{paymentMethod}</strong>
        </Text>
      </div>

      {isApproved && (
        <Text style={{ textAlign: 'center', margin: '24px 0' }}>
          The funds have been added to your account balance. You can now use them for investments.
        </Text>
      )}
    </BaseEmail>
  );
};

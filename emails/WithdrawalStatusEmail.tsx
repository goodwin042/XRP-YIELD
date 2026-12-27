import { Text } from '@react-email/components';
import { BaseEmail } from './components/BaseEmail';

interface WithdrawalStatusEmailProps {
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
}

export const WithdrawalStatusEmail: React.FC<WithdrawalStatusEmailProps> = ({
  username,
  amount,
  crypto,
  destinationAddress,
  transactionId,
  status,
  rejectionReason
}) => {
  const isApproved = status === 'approved';

  return (
    <BaseEmail preview={`Withdrawal ${isApproved ? 'Approved' : 'Rejected'}`} title={`Withdrawal ${isApproved ? 'Approved' : 'Rejected'}`}>
      <Text>
        Hi {username},
      </Text>

      <Text>
        Your withdrawal request has been reviewed and {isApproved ? 'approved' : 'rejected'}.
      </Text>

      <div className={`status ${isApproved ? 'approved' : 'rejected'}`}>
        <strong>{isApproved ? 'APPROVED' : 'REJECTED'}</strong>
      </div>

      <div className="amount">
        <strong>{amount.toLocaleString()} XRP</strong>
      </div>

      <Text style={{ textAlign: 'center', margin: '8px 0 0 0', fontSize: '14px', opacity: 0.9 }}>
        {crypto.name} ({crypto.symbol})
      </Text>

      <div className="details">
        <Text>
          Transaction ID: {transactionId}<br />
          Currency: <strong>{crypto.name}</strong><br />
          Amount: <strong>{amount.toLocaleString()} XRP</strong>
        </Text>
      </div>

      <Text>
        Destination Address:
      </Text>

      <div className="address">
        {destinationAddress}
      </div>

      {isApproved ? (
        <Text style={{ textAlign: 'center', margin: '24px 0' }}>
          The funds have been sent to your designated wallet address.
        </Text>
      ) : rejectionReason ? (
        <div className="rejection-reason">
          <Text>
            <strong>Rejection Reason:</strong><br />
            {rejectionReason}
          </Text>
        </div>
      ) : null}
    </BaseEmail>
  );
};

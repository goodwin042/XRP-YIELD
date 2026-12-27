import { Text } from '@react-email/components';
import { BaseEmail } from './components/BaseEmail';

interface WithdrawalApprovedEmailProps {
  userEmail: string;
  username: string;
  amount: number;
  crypto: {
    name: string;
    symbol: string;
  };
  destinationAddress: string;
  transactionId: string;
}

export const WithdrawalApprovedEmail: React.FC<WithdrawalApprovedEmailProps> = ({
  username,
  amount,
  crypto,
  destinationAddress,
  transactionId
}) => {
  return (
    <BaseEmail preview="Withdrawal Approved" title="Withdrawal Approved">
      <Text>
        Hi {username},
      </Text>

      <Text>
        Your withdrawal request has been reviewed and approved.
      </Text>

      <div className="status approved">
        <strong>APPROVED</strong>
      </div>

      <div className="amount">
        <strong>{amount.toLocaleString()} XRP</strong>
      </div>

      <Text style={{ textAlign: 'center', margin: '0', fontSize: '14px', opacity: 0.9 }}>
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

      <Text style={{ textAlign: 'center', margin: '24px 0' }}>
        The funds have been sent to your designated wallet address.
      </Text>
    </BaseEmail>
  );
};

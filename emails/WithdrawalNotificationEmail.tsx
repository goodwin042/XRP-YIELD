import { Text } from '@react-email/components';
import { BaseEmail } from './components/BaseEmail';

interface WithdrawalNotificationEmailProps {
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
}

export const WithdrawalNotificationEmail: React.FC<WithdrawalNotificationEmailProps> = ({
  withdrawalId,
  username,
  userEmail,
  amount,
  crypto,
  destinationAddress
}) => {
  return (
    <BaseEmail preview="New Withdrawal Request" title="New Withdrawal Request">
      <Text>
        A user has submitted a withdrawal for review:
      </Text>

      <div className="amount">
        <strong>{amount.toLocaleString()} XRP</strong>
      </div>

      <Text style={{ textAlign: 'center', margin: '0', fontSize: '14px', opacity: 0.9 }}>
        {crypto.name} ({crypto.symbol})
      </Text>

      <div className="details">
        <Text>
          User: <strong>{username}</strong><br />
          Email: {userEmail}<br />
          Withdrawal ID: {withdrawalId}<br />
          Currency: <strong>{crypto.name}</strong>
        </Text>
      </div>

      <Text>
        Destination Address:
      </Text>

      <div className="address">
        {destinationAddress}
      </div>
    </BaseEmail>
  );
};

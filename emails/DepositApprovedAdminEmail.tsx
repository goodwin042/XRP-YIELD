import { Text } from '@react-email/components';
import { BaseEmail } from './components/BaseEmail';

interface DepositApprovedAdminEmailProps {
  username: string;
  userEmail: string;
  amount: number;
  paymentMethod: string;
  transactionId: string;
}

export const DepositApprovedAdminEmail: React.FC<DepositApprovedAdminEmailProps> = ({
  username,
  userEmail,
  amount,
  paymentMethod,
  transactionId
}) => {
  return (
    <BaseEmail preview="Deposit Approved" title="Deposit Approved">
      <Text>
        A user deposit has been approved and processed:
      </Text>

      <div className="status approved">
        <strong>APPROVED</strong>
      </div>

      <div className="amount">
        <strong>{amount.toLocaleString()} XRP</strong>
      </div>

      <Text style={{ textAlign: 'center', margin: '0', fontSize: '14px', opacity: 0.9 }}>
        {paymentMethod}
      </Text>

      <div className="details">
        <Text>
          User: <strong>{username}</strong><br />
          Email: {userEmail}<br />
          Transaction ID: {transactionId}<br />
          Payment Method: <strong>{paymentMethod}</strong>
        </Text>
      </div>

      <Text style={{ textAlign: 'center', margin: '24px 0' }}>
        The funds have been added to the user's account balance.
      </Text>
    </BaseEmail>
  );
};

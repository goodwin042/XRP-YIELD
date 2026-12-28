import { Text, Img } from '@react-email/components';
import { BaseEmail } from './components/BaseEmail';

interface DepositNotificationEmailProps {
  depositId: string;
  username: string;
  userEmail: string;
  amount: number;
  paymentMethod: string;
  proofImage?: string;
  transactionId: string;
}

export const DepositNotificationEmail: React.FC<DepositNotificationEmailProps> = ({
  username,
  userEmail,
  amount,
  paymentMethod,
  proofImage,
  transactionId
}) => {
  return (
    <BaseEmail preview="New Deposit Received" title="New Deposit Received">
      <Text>
        A new deposit has been submitted for review:
      </Text>

      <div className="amount">
        <strong>{amount.toLocaleString()} XRP</strong>
      </div>

      <div className="details">
        <Text>
          User: <strong>{username}</strong><br />
          Email: {userEmail}<br />
          Payment Method: <strong>{paymentMethod}</strong><br />
          Transaction ID: {transactionId}
        </Text>
      </div>

      {proofImage && (
        <>
          <Text style={{ textAlign: 'center', margin: '24px 0', fontSize: '14px', fontWeight: 600 }}>
            Proof of Transfer
          </Text>

          <Img
            src={proofImage}
            alt="Proof of Transfer"
            className="proof-image"
          />
        </>
      )}
    </BaseEmail>
  );
};

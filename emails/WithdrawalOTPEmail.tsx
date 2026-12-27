import { Text } from '@react-email/components';
import { BaseEmail } from './components/BaseEmail';

interface WithdrawalOTPEmailProps {
  userEmail: string;
  username: string;
  otpCode: string;
  amount: number;
  cryptoName: string;
}

export const WithdrawalOTPEmail: React.FC<WithdrawalOTPEmailProps> = ({
  otpCode,
  amount,
  cryptoName
}) => {
  return (
    <BaseEmail preview="Withdrawal Verification Code" title="Withdrawal Verification">
      <Text>
        Hi, enter this temporary verification code to continue:
      </Text>

      <div className="code">
        <strong>{otpCode}</strong>
      </div>

      <div className="details">
        <Text>
          Withdrawal Details:<br />
          Amount: <strong>{amount.toLocaleString()} XRP</strong><br />
          Currency: <strong>{cryptoName}</strong>
        </Text>
      </div>

      <Text className="disclaimer">
        Please ignore this email if this wasn't you trying to make a withdrawal from your XRP Yield Platform account.
      </Text>
    </BaseEmail>
  );
};

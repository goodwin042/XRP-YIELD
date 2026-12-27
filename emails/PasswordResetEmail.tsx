import { Text } from '@react-email/components';
import { BaseEmail } from './components/BaseEmail';

interface PasswordResetEmailProps {
  userEmail: string;
  resetCode: string;
}

export const PasswordResetEmail: React.FC<PasswordResetEmailProps> = ({
  resetCode
}) => {
  return (
    <BaseEmail preview="Reset your password" title="Password Reset">
      <Text>
        Enter this temporary verification code to continue:
      </Text>

      <div className="code">
        <strong>{resetCode}</strong>
      </div>

      <Text className="disclaimer">
        Please ignore this email if this wasn't you trying to reset your XRP Yield Platform password.
      </Text>
    </BaseEmail>
  );
};

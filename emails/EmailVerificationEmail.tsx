import { Text } from '@react-email/components';
import { BaseEmail } from './components/BaseEmail';

interface EmailVerificationEmailProps {
  userEmail: string;
  username: string;
  code: string;
}

export const EmailVerificationEmail: React.FC<EmailVerificationEmailProps> = ({
  username,
  code
}) => {
  return (
    <BaseEmail preview="Verify your email to activate your account" title="Verify Your Email">
      <Text>
        Hi {username},
      </Text>

      <Text>
        Enter this verification code to confirm your email address and activate your XRP Yield Platform account:
      </Text>

      <div className="code">
        <strong>{code}</strong>
      </div>

      <Text className="disclaimer">
        This code expires in 15 minutes. If you didn&apos;t create an account with this email, you can safely ignore this message.
      </Text>
    </BaseEmail>
  );
};

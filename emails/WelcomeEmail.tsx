import { Text, Img } from '@react-email/components';
import { BaseEmail } from './components/BaseEmail';
import { LOGO_URL } from './components/brand';

interface WelcomeEmailProps {
  username: string;
  userEmail: string;
}

export const WelcomeEmail: React.FC<WelcomeEmailProps> = ({ username }) => {
  return (
    <BaseEmail preview="Welcome to XRP Yield Platform" title="Welcome to XRP Yield Platform">
      <Text>
        Hi {username},
      </Text>

      <Text>
        Welcome to XRP Yield Platform! Your account has been successfully created and you're ready to start your investment journey.
      </Text>

      <Text>
        Your dashboard is ready — explore earn products, track your portfolio, and start putting your assets to work.
      </Text>

      <Img
        src={LOGO_URL}
        alt="XRP Yield Platform"
        className="full-width-image"
      />
    </BaseEmail>
  );
};

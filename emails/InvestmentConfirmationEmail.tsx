import { Text } from '@react-email/components';
import { BaseEmail } from './components/BaseEmail';

interface InvestmentConfirmationEmailProps {
  userEmail: string;
  username: string;
  planName: string;
  amount: number;
  roiPerDay: number;
  duration: number;
  dailyEarnings: number;
  totalProfit: number;
  totalReturn: number;
  investmentId: string;
}

export const InvestmentConfirmationEmail: React.FC<InvestmentConfirmationEmailProps> = ({
  username,
  planName,
  amount,
  roiPerDay,
  duration,
  dailyEarnings,
  totalProfit,
  totalReturn,
  investmentId
}) => {
  return (
    <BaseEmail preview="Investment Confirmed" title="Investment Confirmed">
      <Text>
        Hi {username},
      </Text>

      <Text>
        Your investment in <strong>{planName}</strong> has been confirmed and is now active. Your daily XRP rewards will be automatically credited to your XRP balance.
      </Text>

      <div className="amount">
        <strong>{amount.toLocaleString()} XRP</strong>
      </div>

      <Text style={{ textAlign: 'center', margin: '8px 0 0 0', fontSize: '14px', opacity: 0.9 }}>
        {planName}
      </Text>

      <div className="details">
        <Text>
          APY: <strong>{roiPerDay}%</strong><br />
          Duration: <strong>{duration} days</strong><br />
          Investment ID: {investmentId}<br />
          Daily Earnings: <strong>{dailyEarnings.toFixed(2)} XRP</strong>
        </Text>
      </div>

      <div className="returns">
        <Text className="returns-title">Projected Returns</Text>

        <div className="return-row">
          <span className="return-label">Daily Earnings</span>
          <span className="return-value positive">+{dailyEarnings.toFixed(2)} XRP</span>
        </div>

        <div className="return-row">
          <span className="return-label">Duration</span>
          <span className="return-value">{duration} days</span>
        </div>

        <div className="return-row">
          <span className="return-label">Total Profit</span>
          <span className="return-value positive">+{totalProfit.toFixed(2)} XRP</span>
        </div>

        <div className="return-row">
          <span className="return-label">Total Return</span>
          <span className="return-value">{totalReturn.toFixed(2)} XRP</span>
        </div>
      </div>

      <Text style={{ textAlign: 'center', margin: '24px 0' }}>
        Daily XRP rewards will be automatically credited to your XRP balance every 24 hours.
      </Text>
    </BaseEmail>
  );
};

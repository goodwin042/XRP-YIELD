import { Text } from '@react-email/components';
import { BaseEmail } from './components/BaseEmail';

interface CheapPlanActivationEmailProps {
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

export const CheapPlanActivationEmail: React.FC<CheapPlanActivationEmailProps> = ({
  username,
  planName,
  roiPerDay,
  duration,
  dailyEarnings,
  totalProfit,
  totalReturn,
  investmentId
}) => {
  return (
    <BaseEmail preview="Welcome Bonus Plan Activated - $20 → $10,000" title="Welcome Bonus Plan Activated!">
      <Text className="subtitle">
        Congratulations {username}! Your exclusive $20 Welcome Bonus has been successfully activated.
      </Text>

      <div className="badge">One-Time Exclusive Offer</div>

      <div className="highlight-box">
        <div className="highlight-label">Investment Capital</div>
        <div className="highlight-amount">$10,000</div>
        <Text style={{ margin: '8px 0 0 0', fontSize: '14px', opacity: 0.9 }}>
          Activated with your $20 Welcome Bonus
        </Text>
      </div>

      <Text>
        Your <strong>{planName}</strong> is now active! This is a special one-time offer that gives you massive returns on your welcome bonus. Here's what you can expect:
      </Text>

      <div className="details">
        <Text>
          <strong>What to Expect:</strong><br /><br />
          • Daily ROI of <strong>${dailyEarnings.toFixed(2)}</strong> will be automatically credited to your account balance every 24 hours<br />
          • Your investment runs for <strong>{duration} days</strong> with a <strong>{roiPerDay}% daily ROI rate</strong><br />
          • Total profit potential: <strong>${totalProfit.toFixed(2)}</strong><br />
          • Platform keeps <strong>$0.00</strong> - you keep 100% of the returns<br />
          • Investment ID: {investmentId}
        </Text>
      </div>

      <div className="feature-list">
        <Text className="feature-item">✅ Daily ROI payouts automatically credited</Text>
        <Text className="feature-item">✅ VIP support priority</Text>
        <Text className="feature-item">✅ Priority withdrawals</Text>
        <Text className="feature-item">✅ Bonus rewards and exclusive perks</Text>
      </div>

      <div className="returns">
        <Text className="returns-title">Your Investment Breakdown</Text>

        <div className="return-row">
          <span className="return-label">Welcome Bonus Used</span>
          <span className="return-value">$20.00</span>
        </div>

        <div className="return-row">
          <span className="return-label">Investment Capital</span>
          <span className="return-value">$10,000.00</span>
        </div>

        <div className="return-row">
          <span className="return-label">Daily Earnings ({roiPerDay}%)</span>
          <span className="return-value positive">+${dailyEarnings.toFixed(2)}</span>
        </div>

        <div className="return-row">
          <span className="return-label">Duration</span>
          <span className="return-value">{duration} days</span>
        </div>

        <div className="return-row">
          <span className="return-label">Total Profit</span>
          <span className="return-value positive">+${totalProfit.toFixed(2)}</span>
        </div>

        <div className="return-row">
          <span className="return-label">Total Return</span>
          <span className="return-value">${totalReturn.toFixed(2)}</span>
        </div>
      </div>

      <Text style={{ textAlign: 'center', margin: '24px 0', fontWeight: '600' }}>
        💰 Total Return: <span style={{ color: '#059669', fontSize: '20px' }}>${totalReturn.toFixed(2)}</span>
      </Text>

      <Text style={{ textAlign: 'center', margin: '24px 0', fontSize: '14px', opacity: 0.9 }}>
        Your daily ROI will be automatically credited to your account balance every 24 hours. No action required on your part!
      </Text>
    </BaseEmail>
  );
};

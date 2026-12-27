import { Text } from '@react-email/components';
import { BaseEmail } from './components/BaseEmail';

interface InvestmentResumeEmailProps {
  userEmail: string;
  username: string;
  planName: string;
  amount: number;
  roiRate: number;
  durationDays: number;
  daysPassed: number;
  missingDays: number;
  profitEarned: number;
  missingProfit: number;
  totalProfit: number;
  investmentId: string;
  startDate: string;
  endDate: string;
}

export const InvestmentResumeEmail: React.FC<InvestmentResumeEmailProps> = ({
  username,
  planName,
  amount,
  roiRate,
  durationDays,
  daysPassed,
  missingDays,
  profitEarned,
  missingProfit,
  totalProfit,
  investmentId,
  startDate,
  endDate
}) => {
  return (
    <BaseEmail preview="Investment Resumed - Credits Added" title="Investment Resumed">
      <Text>
        Hi {username},
      </Text>

      <Text>
        Your investment in <strong>{planName}</strong> has been successfully resumed. We've detected missing XRP reward credits and have added them to your XRP balance.
      </Text>

      <div className="credit-box">
        <Text className="credit-label">Credits Added to Your Account</Text>
        <Text className="credit-amount">+{missingProfit.toFixed(2)} XRP</Text>
        <Text style={{ fontSize: '13px', color: '#047857', marginTop: '8px' }}>
          {missingDays} missing day{missingDays > 1 ? 's' : ''} of profit
        </Text>
      </div>

      <div className="amount">
        <strong>{amount.toLocaleString()} XRP</strong>
      </div>

      <Text style={{ textAlign: 'center', margin: '8px 0 0 0', fontSize: '14px', opacity: 0.9 }}>
        {planName}
      </Text>

      <div className="details">
        <Text>
          APY: <strong>{roiRate}%</strong><br />
          Duration: <strong>{durationDays} days</strong><br />
          Investment ID: {investmentId}<br />
          Start Date: {startDate}<br />
          End Date: {endDate}
        </Text>
      </div>

      <div className="returns">
        <Text className="returns-title">Investment Summary</Text>

        <div className="return-row">
          <span className="return-label">Days Passed</span>
          <span className="return-value">{daysPassed} / {durationDays}</span>
        </div>

        <div className="return-row">
          <span className="return-label">Missing Days Recovered</span>
          <span className="return-value positive">{missingDays}</span>
        </div>

        <div className="return-row">
          <span className="return-label">Previous Profit</span>
          <span className="return-value">{(profitEarned - missingProfit).toFixed(2)} XRP</span>
        </div>

        <div className="return-row">
          <span className="return-label">Credits Added</span>
          <span className="return-value positive">+{missingProfit.toFixed(2)} XRP</span>
        </div>

        <div className="return-row">
          <span className="return-label">Total Profit Earned</span>
          <span className="return-value positive">{totalProfit.toFixed(2)} XRP</span>
        </div>
      </div>

      <Text style={{ textAlign: 'center', margin: '24px 0' }}>
        Your investment is now marked as completed. The missing profits have been credited to your account balance and are available for withdrawal.
      </Text>
    </BaseEmail>
  );
};

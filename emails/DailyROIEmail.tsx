import { Text } from '@react-email/components';
import { BaseEmail } from './components/BaseEmail';

interface DailyROIEmailProps {
  userEmail: string;
  username: string;
  investmentId: string;
  planName: string;
  dailyProfit: number;
  totalProfit: number;
  daysPassed: number;
  totalDays: number;
  accountBalance: number;
}

export const DailyROIEmail: React.FC<DailyROIEmailProps> = ({
  username,
  investmentId,
  planName,
  dailyProfit,
  totalProfit,
  daysPassed,
  totalDays,
  accountBalance
}) => {
  const progressPercentage = Math.round((daysPassed / totalDays) * 100);

  return (
    <BaseEmail preview="XRP Rewards Credited" title="XRP Rewards Credited">
      <Text>
        Hi {username},
      </Text>

      <Text>
        Great news! Your daily XRP rewards have been automatically credited to your XRP balance for your <strong>{planName}</strong> investment.
      </Text>

      <div className="amount">
        <strong>+{dailyProfit.toFixed(2)} XRP</strong>
      </div>

      <Text style={{ textAlign: 'center', margin: '8px 0 0 0', fontSize: '14px', opacity: 0.9 }}>
        Credited to your account
      </Text>

      <div className="details">
        <Text>
          Investment Plan: <strong>{planName}</strong><br />
          Investment ID: {investmentId}<br />
          Days Progress: <strong>{daysPassed} / {totalDays}</strong><br />
          XRP Balance: <strong>{accountBalance.toFixed(2)} XRP</strong>
        </Text>
      </div>

      <div className="progress">
        <Text className="progress-title">Investment Progress</Text>

        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        <div className="progress-info">
          <span>{progressPercentage}% Complete</span>
          <span>Total Profit: {totalProfit.toFixed(2)} XRP</span>
        </div>
      </div>

      <Text style={{ textAlign: 'center', margin: '24px 0' }}>
        Your daily XRP rewards will continue to be automatically credited for {totalDays - daysPassed} more days.
      </Text>
    </BaseEmail>
  );
};

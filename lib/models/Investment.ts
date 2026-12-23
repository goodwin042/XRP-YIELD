import { ObjectId } from 'mongodb';

export interface ProfitHistory {
  date: string;
  rate: number;
  amount: number;
  timestamp: Date;
}

export interface Investment {
  _id?: ObjectId;
  userId: ObjectId;
  planId: number;
  planName: string;
  roiRate: number;
  // 'apy' = roiRate is an annual percentage paid pro-rata daily (amount * roiRate/100 / 365)
  // 'daily' (legacy) = roiRate is a daily percentage (amount * roiRate/100)
  roiType?: 'daily' | 'apy';
  investmentAmount: number;
  durationDays: number;
  daysPassed: number;
  profitEarned: number;
  completionPercentage: number;
  status: 'active' | 'completed' | 'expired';
  profitHistory: ProfitHistory[];
  startDate: Date;
  endDate: Date;
  lastProfitDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface InvestmentPlan {
  id: number;
  name: string;
  min: number;
  max: number | null;
  roiPerDay: number;
  roiType?: 'daily' | 'apy';
  duration: number;
  icon: string;
  color: string;
  accent: string;
  border: string;
  badge: string | null;
  perks: string[];
}

// Daily XRP reward for an investment. 'apy' plans pay pro-rata of the annual
// rate; legacy 'daily' plans pay roiRate% of principal per day.
export const dailyProfitFor = (inv: {
  investmentAmount: number;
  roiRate: number;
  roiType?: 'daily' | 'apy';
}): number =>
  inv.roiType === 'apy'
    ? (inv.investmentAmount * inv.roiRate) / 100 / 365
    : (inv.investmentAmount * inv.roiRate) / 100;

export const createInvestment = (
  userId: ObjectId,
  plan: InvestmentPlan,
  investmentAmount: number
): Omit<Investment, '_id' | 'createdAt' | 'updatedAt'> => {
  const startDate = new Date();
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + plan.duration);

  return {
    userId,
    planId: plan.id,
    planName: plan.name,
    roiRate: plan.roiPerDay,
    roiType: plan.roiType ?? 'daily',
    investmentAmount,
    durationDays: plan.duration,
    daysPassed: 0,
    profitEarned: 0,
    completionPercentage: 0,
    status: 'active',
    profitHistory: [],
    startDate,
    endDate,
    lastProfitDate: startDate,
  };
};

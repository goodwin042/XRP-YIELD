import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';
import { Investment, createInvestment, dailyProfitFor } from '@/lib/models/Investment';
import { User } from '@/lib/models/User';
import { sendInvestmentConfirmationEmail } from '@/lib/email';
import { notifyUser } from '@/lib/notifications';

// Investment plans — 4 fixed-term XRP plans.
// Keep min/max/roiPerDay in sync with app/user-dashboard/invest/page.tsx.
// roiPerDay holds the plan APY (%) and roiType 'apy' makes payouts pro-rata daily.
const investmentPlans = [
  {
    id: 1,
    name: "30-Day Plan",
    min: 100,
    max: 1_000_000,
    roiPerDay: 5,
    roiType: 'apy' as const,
    duration: 30,
    icon: "Zap",
    color: "from-sky-500/20 to-sky-500/5",
    accent: "text-sky-500",
    border: "border-sky-500/30",
    badge: null,
    perks: ["Term: 30 Days", "Rewards: 5% APY", "Fixed-term XRP custody"],
  },
  {
    id: 2,
    name: "90-Day Plan",
    min: 1_000,
    max: 5_000_000,
    roiPerDay: 8,
    roiType: 'apy' as const,
    duration: 90,
    icon: "TrendingUp",
    color: "from-purple-500/20 to-purple-500/5",
    accent: "text-purple-500",
    border: "border-purple-500/30",
    badge: "Popular",
    perks: ["Term: 90 Days", "Rewards: 8% APY", "Fixed-term XRP custody"],
  },
  {
    id: 3,
    name: "180-Day Plan",
    min: 10_000,
    max: 50_000_000,
    roiPerDay: 12,
    roiType: 'apy' as const,
    duration: 180,
    icon: "ShieldCheck",
    color: "from-emerald-500/20 to-emerald-500/5",
    accent: "text-emerald-500",
    border: "border-emerald-500/30",
    badge: null,
    perks: ["Term: 180 Days", "Rewards: 12% APY", "Fixed-term XRP custody"],
  },
  {
    id: 4,
    name: "365-Day Plan",
    min: 100_000,
    max: 100_000_000,
    roiPerDay: 20,
    roiType: 'apy' as const,
    duration: 365,
    icon: "Bot",
    color: "from-amber-500/20 to-amber-500/5",
    accent: "text-amber-500",
    border: "border-amber-500/30",
    badge: "Highest APY",
    perks: ["Term: 365 Days", "Rewards: 20% APY", "Fixed-term XRP custody"],
  },
];

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { planId, amount } = await request.json();

    if (!planId || !amount || amount <= 0) {
      return NextResponse.json({ error: 'Invalid investment data' }, { status: 400 });
    }

    const plan = investmentPlans.find(p => p.id === planId);
    if (!plan) {
      return NextResponse.json({ error: 'Invalid investment plan' }, { status: 400 });
    }

    if (amount < plan.min || (plan.max && amount > plan.max)) {
      return NextResponse.json({ 
        error: `Investment amount must be between ${plan.min.toLocaleString()} and ${(plan.max ?? 'unlimited').toLocaleString()} XRP` 
      }, { status: 400 });
    }

    const { client } = await connectToDatabase();
    const db = client.db();

    // Get user
    const user = await db.collection<User>('users').findOne({ email: authUser.email });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if ((user.totalXrpBalance || 0) < amount) {
      return NextResponse.json({ error: 'Insufficient XRP balance' }, { status: 400 });
    }

    // Create investment
    const investmentData = createInvestment(user._id, plan, amount);
    const result = await db.collection<Investment>('investments').insertOne(investmentData as Investment);

    // Update user balance
    await db.collection<User>('users').updateOne(
      { _id: user._id },
      { 
        $inc: { totalXrpBalance: -amount, activePlans: 1 },
        $set: { updatedAt: new Date() }
      }
    );

    // Process first ROI immediately
    await processDailyROI(result.insertedId.toString(), true);

    await notifyUser(
      user._id,
      'investment',
      'Investment Started',
      `Your investment of ${amount.toLocaleString()} XRP in the ${plan.name} plan is now active. Rewards accrue daily per the plan terms.`,
      { investmentId: result.insertedId.toString(), planId: plan.id, planName: plan.name, amount, status: 'active' }
    );

    // Send investment confirmation email
    try {
      const dailyEarnings = dailyProfitFor({
        investmentAmount: amount,
        roiRate: plan.roiPerDay,
        roiType: plan.roiType,
      });
      const totalProfit = dailyEarnings * plan.duration;
      const totalReturn = amount + totalProfit;
      
      await sendInvestmentConfirmationEmail(user.email, {
        username: user.username,
        planName: plan.name,
        amount: amount,
        roiPerDay: plan.roiPerDay,
        duration: plan.duration,
        dailyEarnings: dailyEarnings,
        totalProfit: totalProfit,
        totalReturn: totalReturn,
        investmentId: result.insertedId.toString()
      });
    } catch (emailError) {
      console.error('Failed to send investment confirmation email:', emailError);
      // Don't fail the investment creation if email fails
    }

    return NextResponse.json({ 
      success: true,
      investmentId: result.insertedId.toString(),
      message: 'Investment created successfully'
    });

  } catch (error) {
    console.error('Investment creation error:', error);
    return NextResponse.json({ 
      error: 'Failed to create investment' 
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    console.log('Auth user:', authUser);
    
    if (!authUser?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { client } = await connectToDatabase();
    const db = client.db();

    // Get user
    const user = await db.collection<User>('users').findOne({ email: authUser.email });
    console.log('Found user:', user?._id);
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get user's investments
    const investments = await db.collection<Investment>('investments')
      .find({ userId: user._id })
      .sort({ createdAt: -1 })
      .toArray();
    
    console.log('Found investments:', investments.length);
    console.log('Investment sample:', investments[0]);

    // Convert ObjectId to string for frontend
    const formattedInvestments = investments.map(inv => ({
      ...inv,
      id: inv._id?.toString() || '',
      userId: inv.userId?.toString() || '',
      // Recompute progress at read time so the bar never shows stale/NaN values
      completionPercentage: Math.min(100, ((inv.daysPassed || 0) / (inv.durationDays || 1)) * 100)
    }));

    return NextResponse.json({ investments: formattedInvestments });

  } catch (error) {
    console.error('Get investments error:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch investments' 
    }, { status: 500 });
  }
}

// Helper function to process daily ROI
async function processDailyROI(investmentId: string, force = false) {
  try {
    const { client } = await connectToDatabase();
    const db = client.db();
    
    const investment = await db.collection<Investment>('investments').findOne({
      _id: new ObjectId(investmentId)
    });

    if (!investment || investment.status !== 'active') {
      return;
    }

    const now = new Date();
    const lastProfitDate = investment.lastProfitDate || investment.startDate;
    const daysSinceLastProfit = Math.floor((now.getTime() - lastProfitDate.getTime()) / (1000 * 60 * 60 * 24));

    if (!force && daysSinceLastProfit < 1) {
      return; // Already processed today
    }

    const daysPassed = investment.daysPassed || 0;
    const dailyProfit = dailyProfitFor(investment);
    const profitHistoryEntry = {
      date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      rate: investment.roiRate,
      amount: dailyProfit,
      timestamp: now
    };

    // Update investment with profit
    await db.collection<Investment>('investments').updateOne(
      { _id: new ObjectId(investmentId) },
      {
        $inc: { 
          profitEarned: dailyProfit,
          daysPassed: 1
        },
        $push: { profitHistory: profitHistoryEntry },
        $set: { 
          lastProfitDate: now,
          updatedAt: now,
          completionPercentage: Math.min(100, ((daysPassed + 1) / investment.durationDays) * 100)
        }
      }
    );

    // Credit the user's XRP balance and total rewards
    await db.collection<User>('users').updateOne(
      { _id: investment.userId },
      {
        $inc: {
          totalXrpBalance: dailyProfit,
          totalReward: dailyProfit
        },
        $set: { updatedAt: now }
      }
    );

    await notifyUser(
      investment.userId,
      'roi',
      'XRP Rewards Credited',
      `Daily XRP rewards of ${dailyProfit.toFixed(6)} from the ${investment.planName} plan (${investment.roiRate}% APY) have been credited to your balance.`,
      { investmentId: investmentId, planName: investment.planName, amount: dailyProfit, rate: investment.roiRate, timestamp: now }
    );

    // Check if investment should be marked as completed
    const updatedInvestment = await db.collection<Investment>('investments').findOne({
      _id: new ObjectId(investmentId)
    });

    if (updatedInvestment && (updatedInvestment.daysPassed || 0) >= updatedInvestment.durationDays) {
      await db.collection<Investment>('investments').updateOne(
        { _id: new ObjectId(investmentId) },
        {
          $set: {
            status: 'completed',
            updatedAt: now
          }
        }
      );

      await db.collection<User>('users').updateOne(
        { _id: updatedInvestment.userId },
        { $inc: { activePlans: -1 }, $set: { updatedAt: now } }
      );
    }

  } catch (error) {
    console.error('Error processing daily ROI:', error);
  }
}

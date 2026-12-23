import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import clientPromise, { getDatabaseName } from '@/lib/mongodb';
import jwt from 'jsonwebtoken';
import { User } from '@/lib/models/User';
import { Target, CreditCard, TrendingUp, Zap } from 'lucide-react';

export async function GET(request: NextRequest) {
  try {
    // Get token from cookies
    const token = request.cookies.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: 'No auth token found' },
        { status: 401 }
      );
    }

    // Verify JWT token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET!) as any;
    } catch (error) {
      return NextResponse.json(
        { success: false, message: 'Invalid token' },
        { status: 401 }
      );
    }

    if (!decoded.userId) {
      return NextResponse.json(
        { success: false, message: 'Invalid token' },
        { status: 401 }
      );
    }

    // Connect to database
    const client = await clientPromise;
    const db = client.db(getDatabaseName());
    const usersCollection = db.collection('users');

    // Check if user is admin
    const user = await usersCollection.findOne({ _id: new ObjectId(decoded.userId) }) as User;
    
    if (!user || !user.role.includes('admin')) {
      return NextResponse.json(
        { success: false, message: 'Access denied' },
        { status: 403 }
      );
    }

    // Get dashboard statistics
    const totalUsers = await usersCollection.countDocuments({ role: 'user' });
    const activeUsers = await usersCollection.countDocuments({ role: 'user', isActive: true });
    const blockedUsers = await usersCollection.countDocuments({ role: 'user', isActive: false });

    // Calculate financial statistics
    const financialStats = await usersCollection.aggregate([
      { $match: { role: 'user' } },
      {
        $group: {
          _id: null,
          totalDeposit: { $sum: '$totalDeposit' },
          totalWithdrawal: { $sum: '$totalWithdrawal' },
          totalReward: { $sum: '$totalReward' },
          totalXrpBalance: { $sum: '$totalXrpBalance' }
        }
      }
    ]).toArray();

    const stats = financialStats[0] || {
      totalDeposit: 0,
      totalWithdrawal: 0,
      totalReward: 0,
      totalXrpBalance: 0
    };

    // Get real deposit transactions
    const depositsCollection = db.collection('deposits');
    const deposits = await depositsCollection
      .find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    // Calculate pending deposits amount
    const pendingDepositsData = await depositsCollection.find({ status: 'pending' }).toArray();
    const pendingDepositsTotal = pendingDepositsData.reduce((sum, deposit) => sum + deposit.amount, 0);
    const pendingDepositsCount = pendingDepositsData.length;

    // Get total deposits count
    const totalDepositsCount = await depositsCollection.countDocuments();

    // Get user information for deposits
    const userIds = deposits.map(d => d.userId);
    const users = await usersCollection.find({ _id: { $in: userIds } }).toArray();
    const userMap: { [key: string]: any } = {};
    users.forEach(user => {
      userMap[user._id.toString()] = user;
    });

    // Get withdrawal transactions
    const withdrawalsCollection = db.collection('withdrawals');
    const withdrawals = await withdrawalsCollection
      .find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    // Calculate pending withdrawals amount
    const pendingWithdrawalsData = await withdrawalsCollection.find({ status: 'pending' }).toArray();
    const pendingWithdrawalsTotal = pendingWithdrawalsData.reduce((sum, withdrawal) => sum + withdrawal.amount, 0);
    const pendingWithdrawalsCount = pendingWithdrawalsData.length;

    // Calculate total approved withdrawals (payouts)
    const approvedWithdrawalsData = await withdrawalsCollection.find({ status: 'approved' }).toArray();
    const totalPayout = approvedWithdrawalsData.reduce((sum, withdrawal) => sum + withdrawal.amount, 0);
    const totalPayoutCount = approvedWithdrawalsData.length;

    // Get total withdrawals count
    const totalWithdrawalsCount = await withdrawalsCollection.countDocuments();

    // Get user information for withdrawals
    const withdrawalUserIds = withdrawals.map(w => w.userId);
    const withdrawalUsers = await usersCollection.find({ _id: { $in: withdrawalUserIds } }).toArray();
    const withdrawalUserMap: { [key: string]: any } = {};
    withdrawalUsers.forEach(user => {
      withdrawalUserMap[user._id.toString()] = user;
    });

    // Format withdrawal transactions
    const withdrawalTransactions = withdrawals.map(withdrawal => {
      const user = withdrawalUserMap[withdrawal.userId.toString()];
      const method = withdrawal.crypto?.symbol || withdrawal.method || 'Unknown';
      return {
        id: withdrawal.withdrawalId || withdrawal._id.toString(),
        type: `Withdrawal - ${method}`,
        amount: withdrawal.amount,
        status: withdrawal.status.charAt(0).toUpperCase() + withdrawal.status.slice(1),
        user: user?.fullName || user?.username || 'Unknown User',
        email: user?.email || 'unknown@example.com',
        paymentMethod: method,
        createdAt: withdrawal.createdAt
      };
    });

    // Format deposit transactions
    const depositTransactions = deposits.map(deposit => {
      const user = userMap[deposit.userId.toString()];
      const method = deposit.paymentMethod || 'Unknown';
      let transactionType = 'Deposit';
      
      // Determine specific type based on payment method
      if (method.toLowerCase().includes('crypto') || method.toLowerCase().includes('usdt') || method.toLowerCase().includes('btc') || method.toLowerCase().includes('eth')) {
        transactionType = 'Crypto Deposit';
      } else if (method.toLowerCase().includes('bank') || method.toLowerCase().includes('transfer')) {
        transactionType = 'Bank Transfer';
      } else {
        transactionType = `Deposit - ${method}`;
      }
      
      return {
        id: deposit.transactionId || deposit._id.toString(),
        type: transactionType,
        amount: deposit.amount,
        status: deposit.status.charAt(0).toUpperCase() + deposit.status.slice(1),
        user: user?.fullName || user?.username || 'Unknown User',
        email: user?.email || 'unknown@example.com',
        paymentMethod: method,
        createdAt: deposit.createdAt
      };
    });

    // Get investment plans count
    const investmentsCollection = db.collection('investments');
    const investmentPlansCount = await investmentsCollection.countDocuments();

    // Get KYC submissions count
    const kycCollection = db.collection('kyc');
    const totalKycSubmissions = await kycCollection.countDocuments();

    // Get total user XP
    const userXpCollection = db.collection('userxp');
    const userXpStats = await userXpCollection.aggregate([
      {
        $group: {
          _id: null,
          totalXP: { $sum: '$totalXP' }
        }
      }
    ]).toArray();
    const totalUserXP = userXpStats[0]?.totalXP || 0;

    // Format stats for frontend
    const formattedStats = [
      // User stats
      { label: "Total Users", value: totalUsers.toString(), icon: "Users", color: "text-blue-500", bg: "bg-blue-500/10" },
      { label: "Active Users", value: activeUsers.toString(), icon: "UserCheck", color: "text-teal-500", bg: "bg-teal-500/10" },
      { label: "Blocked Users", value: blockedUsers.toString(), icon: "UserMinus", color: "text-red-500", bg: "bg-red-500/10" },
      { label: "Investment Plans", value: investmentPlansCount.toString(), icon: "Layers", color: "text-purple-500", bg: "bg-purple-500/10" },
      
      // Deposit stats (Amount type)
      { label: "Total Amt Deposit", value: `$${stats.totalDeposit.toFixed(2)}`, icon: "TrendingUp", color: "text-teal-500", bg: "bg-teal-500/10" },
      { label: "Pending Amt Deposit", value: `$${pendingDepositsTotal.toFixed(2)}`, icon: "Clock", color: "text-orange-500", bg: "bg-orange-500/10" },
      { label: "Total Amt Withdrawal", value: `$${stats.totalWithdrawal.toFixed(2)}`, icon: "ArrowDownLeft", color: "text-primary", bg: "bg-primary/10" },
      { label: "Pending Amt Withdrawal", value: `$${pendingWithdrawalsTotal.toFixed(2)}`, icon: "ArrowUpRight", color: "text-red-500", bg: "bg-red-500/10" },
      { label: "Total Amt Payout", value: `$${totalPayout.toFixed(2)}`, icon: "ArrowDownLeft", color: "text-green-500", bg: "bg-green-500/10" },
      
      // Deposit stats (Count type)
      { label: "Total Deposit", value: totalDepositsCount.toString(), icon: "TrendingUp", color: "text-teal-500", bg: "bg-teal-500/10" },
      { label: "Pending Deposit", value: pendingDepositsCount.toString(), icon: "Clock", color: "text-orange-500", bg: "bg-orange-500/10" },
      { label: "Total Withdrawal", value: totalWithdrawalsCount.toString(), icon: "ArrowDownLeft", color: "text-primary", bg: "bg-primary/10" },
      { label: "Pending Withdrawal", value: pendingWithdrawalsCount.toString(), icon: "ArrowUpRight", color: "text-red-500", bg: "bg-red-500/10" },
      { label: "Total Payout", value: totalPayoutCount.toString(), icon: "ArrowDownLeft", color: "text-green-500", bg: "bg-green-500/10" },
      
      // Other stats
      { label: "Total KYC Submitted", value: totalKycSubmissions.toString(), icon: "Shield", color: "text-indigo-500", bg: "bg-indigo-500/10" },
      { label: "Total User XP", value: totalUserXP.toString(), icon: "Star", color: "text-purple-500", bg: "bg-purple-500/10" },
    ];

    // Combine and sort all transactions by date
    const allTransactions = [...depositTransactions, ...withdrawalTransactions]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 50); // Keep only 50 most recent
    console.log('Total transactions combined:', allTransactions.length);
    console.log('Transaction types:', allTransactions.map(t => t.type));

    return NextResponse.json({
      success: true,
      stats: formattedStats,
      recentTransactions: allTransactions
    });

  } catch (error) {
    console.error('Dashboard API error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}

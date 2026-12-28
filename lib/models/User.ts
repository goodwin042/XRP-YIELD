import { ObjectId } from 'mongodb';

export interface User {
  _id?: ObjectId;
  username: string;
  email: string;
  password: string;
  totalXrpBalance: number;
  totalReward: number;
  totalReferral: number;
  activePlans: number;
  totalWithdrawal: number;
  totalDeposit: number;
  role: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  profileImage?: string;
  fullName?: string;
  phone?: string;
  country?: string;
  referrals?: ObjectId[]; // IDs of users who registered via this user's referral link
}

export const createDefaultUser = (userData: {
  username: string;
  email: string;
  password: string;
  phone?: string;
}): Omit<User, '_id' | 'createdAt' | 'updatedAt'> => {
  return {
    username: userData.username,
    email: userData.email,
    password: userData.password,
    ...(userData.phone ? { phone: userData.phone } : {}),
    totalXrpBalance: 0,
    totalReward: 0,
    totalReferral: 0,
    activePlans: 0,
    totalWithdrawal: 0,
    totalDeposit: 0,
    role: ['user'],
    isActive: true,
    profileImage: 'https://github.com/shadcn.png',
  };
};
 
import { ObjectId } from 'mongodb';

export const DEPOSIT_ADDRESSES_COLLECTION = 'deposit_addresses';

export interface DepositAddress {
  _id?: ObjectId;
  coin: string; // route id matching /user-dashboard/deposit/[id], e.g. "xrp"
  name: string; // display name, e.g. "XRP"
  label?: string; // optional admin label to tell wallets apart, e.g. "Main wallet"
  address: string;
  network: string; // e.g. "XRP Ledger"
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DepositAddressInput {
  coin: string;
  name: string;
  label?: string;
  address: string;
  network: string;
  isActive: boolean;
}

// Basic XRP Ledger classic address check (r + 25-35 base58 chars, no 0OIl)
export const isValidXrpAddress = (address: string): boolean =>
  /^r[1-9A-HJ-NP-Za-km-z]{24,34}$/.test(address);

export const serializeDepositAddress = (doc: DepositAddress) => ({
  id: doc._id?.toString(),
  coin: doc.coin,
  name: doc.name,
  label: doc.label ?? '',
  address: doc.address,
  network: doc.network,
  isActive: doc.isActive,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

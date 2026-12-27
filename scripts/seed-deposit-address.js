/**
 * Seed the deposit_addresses collection with the XRP address that used to be
 * hardcoded in app/user-dashboard/deposit/[id]/page.tsx, so deposits keep
 * working now that addresses are managed from the admin wallet settings page.
 *
 * Usage:
 *   node scripts/seed-deposit-address.js
 */

const { MongoClient } = require('mongodb');
require('dotenv').config({ path: '.env.local' });

const ADDRESS = 'r4SmWwMCBBvk5VN4p9HwYsCdDbxMZiUm8E';

const getDatabaseName = (uri) => {
  try {
    const withoutScheme = uri.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, '');
    const slashIndex = withoutScheme.indexOf('/');
    if (slashIndex === -1) return 'XRP_YIELD';
    const name = withoutScheme.slice(slashIndex + 1).split(/[/?#]/)[0];
    return name || 'XRP_YIELD';
  } catch {
    return 'XRP_YIELD';
  }
};

const main = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');

  const client = new MongoClient(uri);
  await client.connect();

  try {
    const coll = client.db(getDatabaseName(uri)).collection('deposit_addresses');
    const existing = await coll.findOne({ coin: 'xrp', address: ADDRESS });

    if (existing) {
      console.log('Already seeded:', existing._id.toString());
      return;
    }

    const now = new Date();
    const result = await coll.insertOne({
      coin: 'xrp',
      name: 'XRP',
      address: ADDRESS,
      network: 'XRP Ledger',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });
    console.log('Seeded deposit address:', result.insertedId.toString());
  } finally {
    await client.close();
  }
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

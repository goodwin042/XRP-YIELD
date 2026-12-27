import { MongoClient } from 'mongodb';

const options = {};

type GlobalWithMongo = typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>;
};

const getClientPromise = (): Promise<MongoClient> => {
  const globalWithMongo = globalThis as GlobalWithMongo;

  if (globalWithMongo._mongoClientPromise) {
    return globalWithMongo._mongoClientPromise;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    return Promise.reject(new Error('Invalid/Missing environment variable: "MONGODB_URI"'));
  }

  const client = new MongoClient(uri, options);
  const promise = client.connect();
  globalWithMongo._mongoClientPromise = promise;

  return promise;
};

// Lazily-initializing thenable: importing this module must not connect or
// throw, because `next build` evaluates route modules without runtime env vars.
const clientPromise = {
  then<TResult1 = MongoClient, TResult2 = never>(
    onfulfilled?: ((value: MongoClient) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return getClientPromise().then(onfulfilled, onrejected);
  },
} as Promise<MongoClient>;

export default clientPromise;

// Database name is taken from the MONGODB_URI path (e.g. .../XRP_YIELD),
// falling back to XRP_YIELD when the URI has no db segment.
// NOTE: new URL() cannot parse mongodb:// URIs with multiple hosts
// (mongodb://h1:27017,h2:27017/db), so the path is extracted manually.
export const getDatabaseName = (): string => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) return 'XRP_YIELD';
    const withoutScheme = uri.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, '');
    const slashIndex = withoutScheme.indexOf('/');
    if (slashIndex === -1) return 'XRP_YIELD';
    const name = withoutScheme.slice(slashIndex + 1).split(/[/?#]/)[0];
    return name || 'XRP_YIELD';
  } catch {
    return 'XRP_YIELD';
  }
};

export const connectToDatabase = async () => {
  const client = await getClientPromise();
  const db = client.db(getDatabaseName());
  return db;
};

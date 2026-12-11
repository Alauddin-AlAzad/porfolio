import 'dotenv/config';
import dns from 'node:dns';
import { MongoClient, ServerApiVersion } from 'mongodb';

const dnsServers = (process.env.DNS_SERVERS || '')
  .split(',')
  .map((server) => server.trim())
  .filter(Boolean);
if (dnsServers.length) dns.setServers(dnsServers);

const { DB_USER, DB_PASS, DB_HOST, MONGODB_URI } = process.env;

if (!MONGODB_URI) {
  const missing = ['DB_USER', 'DB_PASS', 'DB_HOST'].filter((key) => !process.env[key]);
  if (missing.length) {
    console.error(`Missing in .env: ${missing.join(', ')} (or set MONGODB_URI)`);
    process.exit(1);
  }
}

const uri = MONGODB_URI || `mongodb+srv://${encodeURIComponent(DB_USER)}:${encodeURIComponent(DB_PASS)}@${DB_HOST}/`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

try {
  await client.connect();
  await client.db('admin').command({ ping: 1 });
  console.log('Connected to MongoDB');
} catch (err) {
  console.error('Could not connect to MongoDB:', err.message);
  process.exitCode = 1;
} finally {
  await client.close();
}

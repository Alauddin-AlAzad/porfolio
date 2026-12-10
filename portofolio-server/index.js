import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);

import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { MongoClient, ServerApiVersion } from 'mongodb';

const app = express();
const port = process.env.PORT || 5000;
const seeding = process.argv.includes('--seed');

const allowedOrigins = (process.env.CLIENT_URLS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable('x-powered-by');
app.set('query parser', 'simple');
app.use(helmet());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '100kb' }));

const { DB_USER, DB_PASS, DB_HOST } = process.env;
const uri =
  process.env.MONGODB_URI ||
  `mongodb+srv://${encodeURIComponent(DB_USER)}:${encodeURIComponent(DB_PASS)}@${DB_HOST}/`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

const ok = (res, data, message = 'OK') => res.send({ success: true, message, data });
const notFound = (res, message) => res.status(404).send({ success: false, message, data: null });
const fail = (res, error) => res.status(500).send({ success: false, message: error.message });
const hidden = { projection: { _id: 0 } };

async function run() {
  await client.connect();
  await client.db('admin').command({ ping: 1 });
  console.log('Connected to MongoDB');

  const db = client.db('portfolioDB');
  const profileCollection = db.collection('profile');
  const socialsCollection = db.collection('socials');
  const careerCollection = db.collection('career');
  const skillsCollection = db.collection('skills');
  const projectsCollection = db.collection('projects');
  const blogsCollection = db.collection('blogs');
  const certificationsCollection = db.collection('certifications');
  const streamsCollection = db.collection('streams');
  const contributionsCollection = db.collection('contributions');
  const messagesCollection = db.collection('messages');

  await Promise.all([
    projectsCollection.createIndex({ slug: 1 }, { unique: true }),
    blogsCollection.createIndex({ slug: 1 }, { unique: true }),
  ]);

  if (seeding) {
    await seed(db);
    await client.close();
    return;
  }

  // Lists are small and change only from the admin, so browsers and CDNs may cache them briefly.
  app.use((req, res, next) => {
    if (req.method === 'GET') res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    next();
  });

  // health
  app.get('/', (req, res) => ok(res, null, 'Portfolio server is running'));

  // profile, socials, skills
  app.get('/profile', async (req, res) => {
    try {
      const profile = await profileCollection.findOne({ _id: 'profile' }, hidden);
      ok(res, profile);
    } catch (error) {
      fail(res, error);
    }
  });

  app.get('/socials', async (req, res) => {
    try {
      ok(res, await socialsCollection.find({}, hidden).sort({ order: 1 }).toArray());
    } catch (error) {
      fail(res, error);
    }
  });

  app.get('/skills', async (req, res) => {
    try {
      const skills = await skillsCollection.findOne({ _id: 'skills' }, hidden);
      ok(res, skills ?? { web: [], ml: [] });
    } catch (error) {
      fail(res, error);
    }
  });

  // career
  app.get('/career', async (req, res) => {
    try {
      ok(res, await careerCollection.find({}, hidden).sort({ id: 1 }).toArray());
    } catch (error) {
      fail(res, error);
    }
  });

  // projects
  app.get('/projects', async (req, res) => {
    try {
      ok(res, await projectsCollection.find({}, hidden).sort({ id: 1 }).toArray());
    } catch (error) {
      fail(res, error);
    }
  });

  app.get('/projects/:slug', async (req, res) => {
    try {
      const project = await projectsCollection.findOne({ slug: String(req.params.slug) }, hidden);
      if (!project) return notFound(res, 'Project not found');
      ok(res, project);
    } catch (error) {
      fail(res, error);
    }
  });

  // blogs
  app.get('/blogs', async (req, res) => {
    try {
      const tag = typeof req.query.tag === 'string' ? req.query.tag : '';
      const filter = tag ? { tags: tag } : {};
      ok(res, await blogsCollection.find(filter, hidden).sort({ date: -1 }).toArray());
    } catch (error) {
      fail(res, error);
    }
  });

  app.get('/blogs/:slug', async (req, res) => {
    try {
      const blog = await blogsCollection.findOne({ slug: String(req.params.slug) }, hidden);
      if (!blog) return notFound(res, 'Blog not found');
      ok(res, blog);
    } catch (error) {
      fail(res, error);
    }
  });

  // certifications and streams
  app.get('/certifications', async (req, res) => {
    try {
      ok(res, await certificationsCollection.find({}, hidden).sort({ date: -1 }).toArray());
    } catch (error) {
      fail(res, error);
    }
  });

  app.get('/streams', async (req, res) => {
    try {
      const streams = await streamsCollection.findOne({ _id: 'streams' }, hidden);
      ok(res, streams ?? { channelUrl: null, videos: [] });
    } catch (error) {
      fail(res, error);
    }
  });

  // github contributions: live from GitHub when GITHUB_TOKEN and GITHUB_USERNAME are set, else the seeded copy
  let contributionsCache = { at: 0, data: null };
  app.get('/github/contributions', async (req, res) => {
    try {
      const sixHours = 6 * 60 * 60 * 1000;
      if (contributionsCache.data && Date.now() - contributionsCache.at < sixHours) {
        return ok(res, contributionsCache.data);
      }
      let data = null;
      if (process.env.GITHUB_TOKEN && process.env.GITHUB_USERNAME) {
        data = await fetchGithubContributions(process.env.GITHUB_USERNAME, process.env.GITHUB_TOKEN).catch((error) => {
          console.error('GitHub contributions:', error.message);
          return null;
        });
      }
      if (!data) data = await contributionsCollection.findOne({ _id: 'contributions' }, hidden);
      if (data) contributionsCache = { at: Date.now(), data };
      ok(res, data);
    } catch (error) {
      fail(res, error);
    }
  });

  // contact
  const contactSchema = z.object({
    name: z.string().trim().min(1).max(100),
    email: z.string().trim().email().max(200),
    message: z.string().trim().min(1).max(5000),
  });
  const contactLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false });

  app.post('/contact', contactLimit, async (req, res) => {
    try {
      const parsed = contactSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).send({ success: false, message: 'Please check the form', errors: z.flattenError(parsed.error).fieldErrors });
      }
      await messagesCollection.insertOne({ ...parsed.data, createdAt: new Date() });
      ok(res, null, 'Message sent');
    } catch (error) {
      fail(res, error);
    }
  });

  app.use((req, res) => notFound(res, 'Route not found'));

  app.listen(port, () => {
    console.log(`Portfolio server listening on port ${port}`);
  });
}

async function fetchGithubContributions(username, token) {
  const query = `query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount } }
        }
      }
    }
  }`;
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { login: username } }),
  });
  if (!response.ok) throw new Error(`GitHub responded ${response.status}`);
  const body = await response.json();
  const calendar = body.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) throw new Error(body.errors?.[0]?.message || 'No contribution calendar');
  return {
    source: 'github',
    total: calendar.totalContributions,
    weeks: calendar.weeks.map((week) =>
      week.contributionDays.map((day) => ({ date: day.date, count: day.contributionCount })),
    ),
  };
}

async function seed(db) {
  const force = process.argv.includes('--force');
  const file = new URL('../portfolio-client/src/data/fakeData.json', import.meta.url);
  const data = JSON.parse(await readFile(file, 'utf8'));

  const singles = {
    profile: { _id: 'profile', ...data.profile },
    skills: { _id: 'skills', ...data.skills },
    streams: { _id: 'streams', ...data.streams },
    contributions: { _id: 'contributions', ...data.contributions },
  };
  const lists = {
    socials: data.socials.map((social, index) => ({ ...social, order: index + 1 })),
    career: data.career,
    projects: data.projects,
    blogs: data.blogs,
    certifications: data.certifications,
  };

  for (const [name, doc] of Object.entries(singles)) {
    const collection = db.collection(name);
    if (!force && (await collection.countDocuments()) > 0) {
      console.log(`skip ${name} (has data, use --force to replace)`);
      continue;
    }
    await collection.replaceOne({ _id: doc._id }, doc, { upsert: true });
    console.log(`seeded ${name}`);
  }
  for (const [name, docs] of Object.entries(lists)) {
    const collection = db.collection(name);
    if (!force && (await collection.countDocuments()) > 0) {
      console.log(`skip ${name} (has data, use --force to replace)`);
      continue;
    }
    await collection.deleteMany({});
    if (docs.length) await collection.insertMany(docs.map((doc) => ({ ...doc })));
    console.log(`seeded ${name} (${docs.length})`);
  }
}

run().catch((error) => {
  console.dir(error);
  process.exitCode = 1;
});

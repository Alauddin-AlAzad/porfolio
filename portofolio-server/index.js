import 'dotenv/config';
import dns from 'node:dns';
import { readFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { MongoClient, ServerApiVersion } from 'mongodb';

const dnsServers = (process.env.DNS_SERVERS || '')
  .split(',')
  .map((server) => server.trim())
  .filter(Boolean);
if (dnsServers.length) dns.setServers(dnsServers);

const app = express();
const port = process.env.PORT || 5000;
const seeding = process.argv.includes('--seed');
const production = process.env.NODE_ENV === 'production';

const allowedOrigins = (process.env.CLIENT_URLS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable('x-powered-by');
app.set('trust proxy', process.env.TRUST_PROXY ? Number(process.env.TRUST_PROXY) : production ? 1 : 0);
app.set('query parser', 'simple');
app.use(helmet());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// Writes must come from an allowed site, so another site can't use the admin cookie.
app.use((req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next();
  const origin = req.get('origin');
  if (origin && !allowedOrigins.includes(origin))
    return res.status(403).send({ success: false, message: 'Origin not allowed' });
  next();
});

// On Vercel each request waits for the database and routes from the first start of that instance.
let started = null;
const start = () =>
  (started ??= run().catch((error) => {
    started = null;
    throw error;
  }));
app.use(async (req, res, next) => {
  try {
    await start();
    next();
  } catch (error) {
    console.error(error);
    res.status(503).send({ success: false, message: 'The server is starting, please try again' });
  }
});

const { DB_USER, DB_PASS, DB_HOST } = process.env;
const uri =
  process.env.MONGODB_URI || `mongodb+srv://${encodeURIComponent(DB_USER)}:${encodeURIComponent(DB_PASS)}@${DB_HOST}/`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

const ok = (res, data, message = 'OK') => res.send({ success: true, message, data });
const notFound = (res, message) => res.status(404).send({ success: false, message, data: null });
const fail = (res, error) => {
  console.error(error);
  res.status(500).send({ success: false, message: 'Something went wrong on the server' });
};
const hidden = { projection: { _id: 0 } };
const invalid = (res, error) =>
  res.status(400).send({
    success: false,
    message: 'Please check the form',
    errors: z.flattenError(error).fieldErrors,
  });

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
  const adminsCollection = db.collection('admins');

  await Promise.all([
    projectsCollection.createIndex({ slug: 1 }, { unique: true }),
    blogsCollection.createIndex({ slug: 1 }, { unique: true }),
  ]);

  if (seeding) {
    await seed(db);
    await client.close();
    return;
  }

  await ensureAdmin(adminsCollection);

  // Browsers revalidate every GET (cheap 304s via ETag), so admin edits show up at once.
  app.use((req, res, next) => {
    if (req.method === 'GET') res.set('Cache-Control', 'no-cache');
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

  // github contributions: live from GitHub when GITHUB_TOKEN and GITHUB_USERNAME are set, else the seeded copy.
  // ?year=YYYY returns that calendar year; without it, the last 12 months (like GitHub's profile).
  const contributionsCache = new Map();
  app.get('/github/contributions', async (req, res) => {
    try {
      const thisYear = new Date().getUTCFullYear();
      const rawYear = typeof req.query.year === 'string' ? req.query.year : '';
      const year = /^\d{4}$/.test(rawYear) ? Number(rawYear) : null;
      if (rawYear && (!year || year < 2008 || year > thisYear)) {
        return res.status(400).send({ success: false, message: 'Invalid year', data: null });
      }
      const key = year ? String(year) : 'last';
      const sixHours = 6 * 60 * 60 * 1000;
      const cached = contributionsCache.get(key);
      if (cached && Date.now() - cached.at < sixHours) {
        return ok(res, cached.data);
      }
      let data = null;
      if (process.env.GITHUB_TOKEN && process.env.GITHUB_USERNAME) {
        data = await fetchGithubContributions(process.env.GITHUB_USERNAME, process.env.GITHUB_TOKEN, year).catch((error) => {
          console.error('GitHub contributions:', error.message);
          return null;
        });
      }
      if (!data && !year) data = await contributionsCollection.findOne({ _id: 'contributions' }, hidden);
      if (data) contributionsCache.set(key, { at: Date.now(), data });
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
  const contactLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.post('/contact', contactLimit, async (req, res) => {
    try {
      const parsed = contactSchema.safeParse(req.body);
      if (!parsed.success) return invalid(res, parsed.error);
      await messagesCollection.insertOne({
        id: randomUUID(),
        ...parsed.data,
        read: false,
        createdAt: new Date().toISOString(),
      });
      ok(res, null, 'Message sent');
    } catch (error) {
      fail(res, error);
    }
  });

  // admin auth
  const cookieName = 'pf_admin';
  const sameSite = ['lax', 'strict', 'none'].includes(process.env.COOKIE_SAMESITE)
    ? process.env.COOKIE_SAMESITE
    : production
      ? 'none'
      : 'lax';
  const cookieOptions = {
    httpOnly: true,
    secure: production || sameSite === 'none',
    sameSite,
    path: '/admin',
    maxAge: 12 * 60 * 60 * 1000,
  };
  const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(1).max(200),
  });
  const loginLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
  });
  let dummyHash = null;

  const requireAdmin = async (req, res, next) => {
    try {
      if (!process.env.JWT_SECRET) return res.status(503).send({ success: false, message: 'Set JWT_SECRET in .env' });
      const payload = jwt.verify(req.cookies?.[cookieName] ?? '', process.env.JWT_SECRET, {
        audience: 'portfolio-admin',
      });
      const admin = await adminsCollection.findOne({ email: payload.sub });
      if (!admin) throw new Error('No admin');
      req.admin = { email: admin.email, name: admin.name };
      next();
    } catch {
      res.status(401).send({ success: false, message: 'Please sign in' });
    }
  };

  app.post('/admin/login', loginLimit, async (req, res) => {
    try {
      if (!process.env.JWT_SECRET) return res.status(503).send({ success: false, message: 'Set JWT_SECRET in .env' });
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) return invalid(res, parsed.error);
      const admin = await adminsCollection.findOne({
        email: parsed.data.email,
      });
      dummyHash ??= await bcrypt.hash('not-a-password', 10);
      const matches = await bcrypt.compare(parsed.data.password, admin?.passwordHash ?? dummyHash);
      if (!admin || !matches) return res.status(401).send({ success: false, message: 'Wrong email or password' });
      const token = jwt.sign({ sub: admin.email }, process.env.JWT_SECRET, {
        audience: 'portfolio-admin',
        expiresIn: '12h',
      });
      res.cookie(cookieName, token, cookieOptions);
      ok(res, { email: admin.email, name: admin.name }, 'Signed in');
    } catch (error) {
      fail(res, error);
    }
  });

  app.post('/admin/logout', (req, res) => {
    res.clearCookie(cookieName, { ...cookieOptions, maxAge: undefined });
    ok(res, null, 'Signed out');
  });

  app.get('/admin/me', requireAdmin, (req, res) => {
    res.set('Cache-Control', 'no-store');
    ok(res, req.admin);
  });

  // admin: profile, skills, streams, socials
  const text = (max = 300) => z.string().trim().max(max);
  const link = z
    .string()
    .trim()
    .max(1000)
    .refine((value) => {
      if (value.startsWith('/')) return !value.startsWith('//');
      try {
        return new URL(value).protocol === 'https:';
      } catch {
        return false;
      }
    }, 'Use an https:// link or a path that starts with /')
    .nullable()
    .optional();
  const singles = {
    profile: z.object({
      name: text(100).min(1),
      firstName: text(60).optional(),
      handle: text(60).optional(),
      headline: z.array(text(80)).max(10),
      availableForHire: z.boolean(),
      email: z.string().trim().email().nullable().optional().or(z.literal('')),
      resumeUrl: link,
      careerVideoUrl: link,
      avatar: link,
      funSidePrompt: text(200).optional(),
      funSideCta: text(80).optional(),
      funSideDisclaimer: text(200).optional(),
      footer: z
        .object({
          copyright: text(200).optional(),
          tagline: text(200).optional(),
        })
        .optional(),
    }),
    skills: z.object({
      web: z
        .array(
          z.object({
            name: text(60).min(1),
            value: z.number().min(0).max(100),
          }),
        )
        .max(30),
      ml: z
        .array(
          z.object({
            name: text(60).min(1),
            value: z.number().min(0).max(100),
          }),
        )
        .max(30),
    }),
    streams: z.object({
      channelUrl: link,
      videos: z
        .array(
          z.object({
            id: z.number().int(),
            title: text(200).min(1),
            label: text(100).nullable().optional(),
            duration: text(20).optional(),
            track: z.enum(['V1', 'V2', 'V3']),
            thumbnail: link,
            url: link,
          }),
        )
        .max(20),
    }),
  };
  const singleCollections = {
    profile: profileCollection,
    skills: skillsCollection,
    streams: streamsCollection,
  };

  for (const name of Object.keys(singles)) {
    app.put(`/admin/${name}`, requireAdmin, async (req, res) => {
      try {
        const parsed = singles[name].safeParse(req.body);
        if (!parsed.success) return invalid(res, parsed.error);
        await singleCollections[name].replaceOne({ _id: name }, { _id: name, ...parsed.data }, { upsert: true });
        ok(res, parsed.data, 'Saved');
      } catch (error) {
        fail(res, error);
      }
    });
  }

  const socialsSchema = z
    .array(
      z.object({
        id: z
          .string()
          .trim()
          .regex(/^[a-z0-9-]+$/),
        label: text(40).min(1),
        url: link,
      }),
    )
    .max(12);
  app.put('/admin/socials', requireAdmin, async (req, res) => {
    try {
      const parsed = socialsSchema.safeParse(req.body);
      if (!parsed.success) return invalid(res, parsed.error);
      await socialsCollection.deleteMany({});
      if (parsed.data.length) {
        await socialsCollection.insertMany(parsed.data.map((social, index) => ({ ...social, order: index + 1 })));
      }
      ok(res, parsed.data, 'Saved');
    } catch (error) {
      fail(res, error);
    }
  });

  // admin: career, projects, blogs, certifications
  const slug = z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and dashes');
  const date = z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');
  const lists = {
    career: {
      collection: careerCollection,
      schema: z.object({
        type: z.enum(['education', 'work']),
        organization: text(120).min(1),
        role: text(160).optional(),
        start: text(30).optional(),
        end: text(30).optional(),
        location: text(120).optional(),
        logo: link,
        links: z.object({ website: link, twitter: link, linkedin: link }).partial().optional(),
      }),
    },
    projects: {
      collection: projectsCollection,
      schema: z.object({
        slug,
        title: text(120).min(1),
        description: text(500).optional(),
        status: z.enum(['live', 'archived']),
        tags: z.array(text(40)).max(20),
        image: link,
        links: z.object({ live: link, source: link }).partial().optional(),
        featured: z.boolean().optional(),
        featuredOrder: z.number().int().min(1).max(20).nullable().optional(),
        framePosition: text(30).nullable().optional(),
        comingSoon: z.boolean().optional(),
      }),
    },
    blogs: {
      collection: blogsCollection,
      schema: z.object({
        slug,
        title: text(160).min(1),
        subtitle: text(300).optional(),
        date,
        tags: z.array(text(40)).max(20),
        url: link,
        body: z.string().max(60000).optional(),
      }),
    },
    certifications: {
      collection: certificationsCollection,
      schema: z.object({
        title: text(200).min(1),
        issuer: text(120).min(1),
        date,
        logo: link,
        url: link,
      }),
    },
  };
  const duplicate = (res, error) =>
    error?.code === 11000
      ? res.status(409).send({ success: false, message: 'That slug is already used' })
      : fail(res, error);

  for (const [list, { collection, schema }] of Object.entries(lists)) {
    app.post(`/admin/${list}`, requireAdmin, async (req, res) => {
      try {
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) return invalid(res, parsed.error);
        const [last] = await collection.find({}, hidden).sort({ id: -1 }).limit(1).toArray();
        const id = (last?.id ?? 0) + 1;
        const doc = { ...parsed.data, id };
        if (list === 'projects') doc.number = `no. ${String(id).padStart(3, '0')}`;
        await collection.insertOne(doc);
        ok(res, doc, 'Created');
      } catch (error) {
        duplicate(res, error);
      }
    });

    app.put(`/admin/${list}/:id`, requireAdmin, async (req, res) => {
      try {
        const id = Number(req.params.id);
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) return invalid(res, parsed.error);
        const existing = await collection.findOne({ id }, hidden);
        if (!existing) return notFound(res, 'Not found');
        const doc = { ...parsed.data, id };
        if (list === 'projects') doc.number = existing.number;
        await collection.replaceOne({ id }, doc);
        ok(res, doc, 'Saved');
      } catch (error) {
        duplicate(res, error);
      }
    });

    app.delete(`/admin/${list}/:id`, requireAdmin, async (req, res) => {
      try {
        const { deletedCount } = await collection.deleteOne({
          id: Number(req.params.id),
        });
        if (!deletedCount) return notFound(res, 'Not found');
        ok(res, null, 'Deleted');
      } catch (error) {
        fail(res, error);
      }
    });
  }

  // admin: messages
  app.get('/admin/messages', requireAdmin, async (req, res) => {
    try {
      res.set('Cache-Control', 'no-store');
      ok(res, await messagesCollection.find({}, hidden).sort({ createdAt: -1 }).toArray());
    } catch (error) {
      fail(res, error);
    }
  });

  app.delete('/admin/messages/:id', requireAdmin, async (req, res) => {
    try {
      const { deletedCount } = await messagesCollection.deleteOne({
        id: String(req.params.id),
      });
      if (!deletedCount) return notFound(res, 'Not found');
      ok(res, null, 'Deleted');
    } catch (error) {
      fail(res, error);
    }
  });

  // admin: image uploads go from the browser straight to Cloudinary with a signature from here
  const uploadSchema = z.object({
    folder: z.enum(['profile', 'career', 'projects', 'certifications', 'streams']),
  });
  app.post('/admin/uploads/signature', requireAdmin, (req, res) => {
    try {
      const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
      if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
        return res.status(503).send({
          success: false,
          message: 'Image upload is off: set the CLOUDINARY_* keys in .env',
        });
      }
      const parsed = uploadSchema.safeParse(req.body);
      if (!parsed.success) return invalid(res, parsed.error);
      const folder = `${process.env.CLOUDINARY_FOLDER || 'portfolio'}/${parsed.data.folder}`;
      const timestamp = Math.floor(Date.now() / 1000);
      const allowedFormats = 'jpg,jpeg,png,webp,svg,gif';
      const toSign = `allowed_formats=${allowedFormats}&folder=${folder}&timestamp=${timestamp}`;
      const signature = createHash('sha1')
        .update(toSign + CLOUDINARY_API_SECRET)
        .digest('hex');
      ok(res, {
        uploadUrl: `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        apiKey: CLOUDINARY_API_KEY,
        timestamp,
        signature,
        folder,
        allowed_formats: allowedFormats,
      });
    } catch (error) {
      fail(res, error);
    }
  });

  app.use((req, res) => notFound(res, 'Route not found'));

  if (!process.env.VERCEL) {
    app.listen(port, () => {
      console.log(`Portfolio server listening on port ${port}`);
    });
  }
}

async function ensureAdmin(adminsCollection) {
  await adminsCollection.createIndex({ email: 1 }, { unique: true });
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  if (await adminsCollection.findOne({ email })) return;
  await adminsCollection.insertOne({
    email,
    name: process.env.ADMIN_NAME || 'Admin',
    passwordHash: await bcrypt.hash(password, 12),
  });
  console.log(`Admin account created for ${email}`);
}

const GITHUB_LEVELS = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

async function fetchGithubContributions(username, token, year = null) {
  const query = `query($login: String!, $from: DateTime, $to: DateTime) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        contributionYears
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount contributionLevel } }
        }
      }
    }
  }`;
  const variables = { login: username };
  if (year) {
    variables.from = `${year}-01-01T00:00:00Z`;
    variables.to = `${year}-12-31T23:59:59Z`;
  }
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!response.ok) throw new Error(`GitHub responded ${response.status}`);
  const body = await response.json();
  const collection = body.data?.user?.contributionsCollection;
  const calendar = collection?.contributionCalendar;
  if (!calendar) throw new Error(body.errors?.[0]?.message || 'No contribution calendar');
  return {
    source: 'github',
    year,
    years: collection.contributionYears ?? [],
    total: calendar.totalContributions,
    weeks: calendar.weeks.map((week) =>
      week.contributionDays.map((day) => ({
        date: day.date,
        count: day.contributionCount,
        level: GITHUB_LEVELS[day.contributionLevel] ?? undefined,
      })),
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
    socials: data.socials.map((social, index) => ({
      ...social,
      order: index + 1,
    })),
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

start().catch((error) => {
  console.dir(error);
  if (!process.env.VERCEL) process.exitCode = 1;
});

export default app;

# Alauddin Al Azad | Portfolio

Personal portfolio of Alauddin Al Azad, Software Engineer, with its own admin panel and a 3D "fun side".

**Live site:** [www.alauddinalazad.tech](https://www.alauddinalazad.tech/)

- `portfolio-client/`: the website (Vite, React, Tailwind CSS).
- `portofolio-server/`: the API (Node, Express, MongoDB).

## Features

- **Home page:** hero with "Available for Hire" and "Email Me" buttons, career mountain with clickable peaks (each opens a card with role, dates and place, and a video on the flip side), skills radar charts (Web Development, ML / AI), featured projects carousel, GitHub contribution grid, streams timeline and certifications.
- **Projects and blogs:** a projects page, a blog list with tag filter, and blog posts written in Markdown.
- **Fun side (`/interesting`):** a 3D low-poly park built with three.js. Click the billboard to fly up to a Projects / Skills / Experience menu, visit the résumé stand (keys R, E, C for résumé, education and certificates), switch day and night, and see the Bangladesh flag. three.js loads only after Enter.
- **Dark mode and sound:** dark by default with a header toggle; optional background tune and click sounds made with the Web Audio API (no audio files).
- **Contact:** "Let's Talk" opens a form that saves messages to the database.
- **Admin panel (`/admin`):** sign in to edit the profile, socials, skills, career, projects, blogs, certifications and streams, upload images to Cloudinary, and read contact messages.
- **Works without the API:** with no `VITE_API_URL`, the site runs on the placeholder data in `fakeData.json`.
- **SEO:** at build time `portfolio-client/scripts/prerender.mjs` writes one HTML file per page (home, projects, notes, each note, fun side) with its own title, description, canonical link, link previews and structured data, and the page's text for crawlers that don't run JavaScript. It also writes `sitemap.xml` (with every note) and `404.html`. Notes added in the admin panel join the sitemap at the next deploy.

## Tech stack

- **Website:** React 19, Vite 8, Tailwind CSS 4, react-router-dom 7, @tanstack/react-query, axios, framer-motion, three.js, sonner, clsx, tailwind-merge, oxlint.
- **API:** Node.js, Express 5, MongoDB (native driver, Atlas), zod, jsonwebtoken, bcryptjs, helmet, cors, express-rate-limit, cookie-parser, dotenv.
- **Hosting:** Vercel for the website and the API, MongoDB Atlas for the database, Cloudinary for images.

## Run it locally

```bash
# API
cd portofolio-server
cp .env.example .env   # fill in the database, admin and JWT keys
npm install
npm run seed           # optional: fill empty collections from portfolio-client/src/data/fakeData.json
npm run dev

# Website
cd portfolio-client
cp .env.example .env   # set VITE_API_URL=http://localhost:5000, or leave it empty to use fakeData.json
npm install
npm run dev
```

`fakeData.json` holds placeholder content. Replace it with your own details before you seed the live database.

`node check-db.js` in `portofolio-server` checks the database connection.

## Environment variables

Copy `.env.example` to `.env` in each folder. Never commit `.env`.

- **Website (`portfolio-client/.env`):** `VITE_API_URL` (leave empty to use `fakeData.json`).
- **API, database:** `DB_USER`, `DB_PASS`, `DB_HOST`, or `MONGODB_URI` instead; `DNS_SERVERS` (optional).
- **API, server:** `PORT`, `CLIENT_URLS`, `NODE_ENV`, `TRUST_PROXY` (optional), `COOKIE_SAMESITE` (optional).
- **API, admin:** `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`.
- **API, GitHub contributions (optional):** `GITHUB_USERNAME`, `GITHUB_TOKEN`.
- **API, image uploads (optional):** `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER`.

## Scripts

- **Website:** `npm run dev`, `npm run build`, `npm run preview`, `npm run lint`.
- **API:** `npm run dev`, `npm start`, `npm run seed`.

## Deploy

- **Website:** any static host. `vercel.json` (Vercel) and `public/_redirects` (Netlify) send every path to `index.html`, so reloading a page like `/blogs/some-post` works.
- **API:** set `NODE_ENV=production` and `CLIENT_URLS` to the site's address. Behind a host's proxy (Render, Railway and similar) the server trusts one proxy by default so rate limits see each visitor; change it with `TRUST_PROXY`.
- **API on Vercel:** import the repo as a second Vercel project with Root Directory `portofolio-server`. `portofolio-server/vercel.json` runs it in Mumbai (`bom1`, keep it near the Atlas cluster) and sends every path to `index.js`, which exports the app; on Vercel it doesn't call `listen`, and each request waits for the database connection, which stays open while the instance is warm. Rate limits are kept per instance there.
- **Admin sign-in on Safari:** Safari drops the login cookie when the site and the API are on different domains. Host the API on a subdomain of the site (site `example.com`, API `api.example.com`) and set `COOKIE_SAMESITE=lax`.
- **DNS:** if your network can't resolve the `mongodb+srv` address, set `DNS_SERVERS=8.8.8.8,1.1.1.1` in your local `.env`. Leave it empty on the host.

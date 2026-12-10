# PORTFOLIO

MERN project.

- `portfolio-client/`: the website (Vite + React + react-router-dom).
- `portofolio-server/`: the API (Node + Express + MongoDB). Until `VITE_API_URL` is set, the client runs on the same data from `fakeData.json`, so the UI can be built first.

## Rules

- **Stack:** Vite, React, Tailwind CSS v4, react-router-dom, @tanstack/react-query, axios, zustand, react-hook-form, zod, framer-motion (`LazyMotion` + `m.*` only), lucide-react, react-icons (brand logos only: LinkedIn, X, GitHub, YouTube, Peerlist), clsx, tailwind-merge, sonner. Ask before adding any other library.
- **Design source:** Figma file `7dJAW9XMgYgocwcqsaUmyX`. Page "📸 Captures (original)" holds the pixel reference: `Home / Desktop / Light`, `Home / Mobile / Light`, `Blogs / Desktop / Light`, `Blogs / Mobile / Light`, `Projects / Desktop / Dark`, `Projects / Mobile / Dark`, `Fun Side / Enter / Desktop`, `Fun Side / Enter / Mobile`. Page "🛠 Home Desktop – System" holds the components (`Button/Small`, `Button/Outline`, `Social Link`, `Certification Row`, icons, logos). Read the node with the Figma MCP before building a section. Match Figma spacing, colors and fonts exactly.
- **Colors:** use only the Tailwind tokens in `portfolio-client/src/index.css`. They mirror the Figma "Color" variables (Light and Dark modes). No raw hex values in components. Dark mode is the `.dark` class on `<html>`, toggled from the header and saved in localStorage (`portfolio-theme`).
- **Fonts:** `font-heading` (Manrope) for the name, section titles and project titles; `font-body` (Inter, default) for everything else; `font-mono` (JetBrains Mono, standing in for Consolas) for stream timestamps.
- **Text styles:** use the `text-*` sizes in `index.css`, named after the Figma text styles: `text-display` (36/40), `text-section` (24/32), `text-card` (18/28), `text-body-lg` (16/24), `text-body` (14/20), `text-label` (12/16), `text-tag` (11/17), `text-caption` (11).
- **Language:** code, strings and comments in English. Keep comments minimal.
- **Responsive:** mobile first. Check every page at 400px and 1440px. Content column is `max-w-5xl` (1024px) centred, like the Figma frames.
- **Data:** `src/data/api.js` calls the server through `src/lib/apiClient.js` when `VITE_API_URL` is set (it unwraps `{ success, message, data }` and turns a 404 into `null`); without it the same functions come from `src/data/fakeApi.js`, which reads `src/data/fakeData.json`. Components read data only through the react-query hooks in `src/hooks/` (`useProfile`, `useCareer`, `useProjects`, `useBlogs`, `useCertifications`, `useStreams`, `useGithubContributions`). No hardcoded content inside components.
- **Scope:** do not change files that are not part of the current task.

## Structure (`portfolio-client/src`)

- `components/layout/`: `Layout` (sticky header with avatar, Blogs link, theme toggle and sound toggle; footer with socials, illustration, big outlined name and copyright). `Container` sets the `max-w-5xl` column.
- `components/ui/`: one component per Figma component. `Button` (small pill: optional icon + label, matches `Button/Small`), `OutlineButton` (160×40, matches `Button/Outline`), `SocialLink` (icon + label), `SectionHeader` (eyebrow in `text-eyebrow` colour + title, e.g. "So Far / Career"), `Tag` (tech chip), `cn()` helper from `lib/cn.js`.
- `components/home/`: one file per section, in page order: `Hero`, `Career` (mountain SVG with clickable peak labels; the selected peak shows a card with logo, org, role, dates, place and an orange line from the peak to the card; the flip side plays the "Hear me talk about it" video), `Skills` (two radar charts drawn in plain SVG: Web Development, ML / AI), `FeaturedProjects` (carousel with framed preview), `GithubContributions` (week grid with Less→More legend), `Streams` (featured video + timeline tracks V1–V3, A1), `Certifications` (`CertificationRow` list + "+ N More").
- `pages/`: one file per route, lazy-loaded in `App.jsx` (Home is eager): `/`, `/blogs`, `/blogs/:slug`, `/projects`, `/interesting` (the "fun side" Enter screen, full-screen and always dark with `fun-*` tokens, outside `Layout` like `/projects`; the 3D scene is out of scope for now).
- `hooks/`: react-query hooks over `data/api.js`, plus `useTheme`.
- `pages/BlogPost.jsx` renders a blog's Markdown `body` with `lib/markdown.jsx` (small built-in renderer that only builds React elements, no HTML injection); with no body it links to `url`. `/blogs` keeps the tag filter in `?tag=`.
- `components/layout/ContactDialog.jsx`: the footer's "Let's Talk" opens a dialog that posts to `/contact` (shows up in admin Messages); without the server it falls back to `mailto:`.
- `lib/preload.js`: route chunks and their first query; `PrefetchLink` loads both on hover/focus. `lib/loadMotion.js` loads the framer-motion features on demand (`<LazyMotion features={loadMotionFeatures}>`). Vendor libraries are split into their own chunks in `vite.config.js`.
- `pages/admin/` + `components/admin/`: the admin panel at `/admin` (lazy-loaded, needs `VITE_API_URL`). `AdminLayout` (sidebar, sign-out, redirects to `/admin/login`), `Editors.jsx` (`SingleEditor` for profile/skills/streams/socials, `ListEditor` for career/projects/blogs/certifications), `fields.jsx` (field configs: text, textarea, number, toggle, select, tags, lines, date, image upload, repeater). Calls live in `data/adminApi.js` (cookie-based `lib/adminClient.js`); `hooks/useAdmin.js` refreshes the public queries after a save and shows sonner toasts.
- **Speed:** keep UI animations short (about 150–350 ms); new pages open at the top (`ScrollToTop`).
- `data/fakeData.json`: `profile`, `socials`, `career[]` (`org`, `role`, `start`, `end`, `place`, `logo`, `peak`), `skills` (`web[]`, `ml[]` with `name`, `value` 0–100), `projects[]`, `blogs[]`, `certifications[]`, `streams[]`, `contributions` (weeks × days counts).
- `assets/`: images exported from Figma (avatar, footer illustration, logos, mountain SVG).

## Backend rules (`portofolio-server`)

- **One file:** all server code lives in `index.js`: the `dns.setServers` line, Express setup, the `MongoClient` with `ServerApiVersion.v1`, and `run().catch(console.dir)`.
- **Connection:** already set up in `index.js` and working. The URI is built from `DB_USER`, `DB_PASS` and `DB_HOST` in `.env` with `encodeURIComponent`; `MONGODB_URI`, if set, overrides it (for a local database). Do not change it.
- **Driver:** the native `mongodb` driver only (no Mongoose). Database: `portfolioDB`.
- **Inside `run()`:** define the collections and every route after `client.connect()`.
- **Collections:** one-document collections `profile`, `skills`, `streams`, `contributions` (each with a fixed `_id` of the same name); lists `socials` (sorted by `order`), `career`, `projects` (sorted by `id`), `blogs`, `certifications` (newest first); `messages`. Responses hide `_id`. Unique indexes on `projects.slug` and `blogs.slug`.
- **Public routes:** `GET /profile`, `/socials`, `/skills`, `/career`, `/projects`, `/projects/:slug`, `/blogs` (`?tag=`), `/blogs/:slug`, `/certifications`, `/streams`, `/github/contributions` (live from GitHub GraphQL when `GITHUB_TOKEN` and `GITHUB_USERNAME` are set, else the seeded `contributions` document; cached for 6 h), `POST /contact` (zod-validated, rate-limited, saved to `messages`). A missing slug answers 404. GET responses carry `Cache-Control: no-cache` (revalidated via ETag), so admin edits show at once.
- **Admin:** `admins` collection; the first start creates the account from `ADMIN_EMAIL` / `ADMIN_PASSWORD` (bcrypt). `POST /admin/login` (rate-limited) sets a 12 h JWT cookie `pf_admin` (httpOnly, path `/admin`, `SameSite=Lax` locally, `None; Secure` when `NODE_ENV=production`), signed with `JWT_SECRET`; `POST /admin/logout`, `GET /admin/me`. Protected writes: `PUT /admin/profile|skills|streams|socials`, `POST /admin/:list`, `PUT|DELETE /admin/:list/:id` for `career`, `projects`, `blogs`, `certifications` (numeric `id`, projects get `number`), `GET|DELETE /admin/messages`, `POST /admin/uploads/signature` (Cloudinary signed direct upload; 503 until `CLOUDINARY_*` are set). Every body is zod-validated; errors come back as `errors` by field; a taken slug answers 409.
- **Security:** helmet, CORS allow-list with credentials (`CLIENT_URLS`), non-GET requests from other origins are refused, rate limits on `POST /contact` and `/admin/login`, zod validation on every input, 100kb JSON limit. `GITHUB_TOKEN`, `JWT_SECRET` and the Cloudinary secret never leave the server.
- **Responses:** `{ success, message, data }`. Wrap every route in `try/catch` and respond with `res.status(500).send({ success: false, message: error.message })`.
- **Seeding:** `npm run seed` (`node index.js --seed`) fills empty collections in `portfolioDB` from `portfolio-client/src/data/fakeData.json`; add `-- --force` to replace existing data. Env keys are listed in `.env.example`.
- **Comments:** one short comment line above each group of routes. No other comments.
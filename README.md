# Portfolio

A personal portfolio site with an admin panel.

- `portfolio-client/`: the website (Vite, React, Tailwind CSS).
- `portofolio-server/`: the API (Node, Express, MongoDB).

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

## Deploy

- **Website:** any static host. `vercel.json` (Vercel) and `public/_redirects` (Netlify) send every path to `index.html`, so reloading a page like `/blogs/some-post` works.
- **API:** set `NODE_ENV=production` and `CLIENT_URLS` to the site's address. Behind a host's proxy (Render, Railway and similar) the server trusts one proxy by default so rate limits see each visitor; change it with `TRUST_PROXY`.
- **API on Vercel:** import the repo as a second Vercel project with Root Directory `portofolio-server`. `portofolio-server/vercel.json` runs it in Mumbai (`bom1`, keep it near the Atlas cluster) and sends every path to `index.js`, which exports the app; on Vercel it doesn't call `listen`, and each request waits for the database connection, which stays open while the instance is warm. Rate limits are kept per instance there.
- **Admin sign-in on Safari:** Safari drops the login cookie when the site and the API are on different domains. Host the API on a subdomain of the site (site `example.com`, API `api.example.com`) and set `COOKIE_SAMESITE=lax`.
- **DNS:** if your network can't resolve the `mongodb+srv` address, set `DNS_SERVERS=8.8.8.8,1.1.1.1` in your local `.env`. Leave it empty on the host.

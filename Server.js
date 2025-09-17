/**
 * server.js (CommonJS)
 * Minimal Express server that mimics basic Random User API endpoints.
 * Uses node-fetch v2 to support older Node versions.
 */

const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch'); // v2: CommonJS-compatible

const app = express();
app.use(cors());

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const BOOTSTRAP_COUNT = 1000; // number of users to pull on startup
let storedUsers = [];

/** Fetch initial data from randomuser.me and store in memory */
async function bootstrapData() {
  try {
    console.log(`Bootstrapping ${BOOTSTRAP_COUNT} users from randomuser.me...`);
    const url = `https://randomuser.me/api/?results=${BOOTSTRAP_COUNT}&inc=name,gender,email,location,picture,phone,cell,dob&noinfo=true`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`Remote API returned ${resp.status}`);
    const json = await resp.json();
    storedUsers = Array.isArray(json.results) ? json.results.slice() : [];
    console.log(`Stored ${storedUsers.length} users in memory.`);
  } catch (err) {
    console.error('Failed to bootstrap data:', err);
    storedUsers = [];
  }
}

/** Return up to n random unique samples from storedUsers */
function sampleUsers(n) {
  const out = [];
  if (!storedUsers.length) return out;
  const m = Math.min(n, storedUsers.length);
  const idx = Array.from({ length: storedUsers.length }, (_, i) => i);
  // Fisher-Yates shuffle on indices
  for (let i = idx.length - 1; i > 0 && out.length < m; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  for (let i = 0; i < m; i++) out.push(storedUsers[idx[i]]);
  return out;
}

/** GET /api - returns 1 user or ?results=N users */
app.get('/api', (req, res) => {
  const q = req.query;
  let n = 1;
  if (q && q.results) {
    const parsed = Number(q.results);
    if (Number.isFinite(parsed) && parsed >= 1) n = Math.floor(parsed);
  }

  const returned = n === 1 ? sampleUsers(1) : sampleUsers(n);
  const info = {
    results: returned.length,
    seed: String(Date.now()),
    page: 1,
    version: '1.4'
  };

  res.json({ results: returned, info });
});

/** Optional admin route to refresh storedUsers from randomuser.me */
app.get('/admin/refresh', async (req, res) => {
  const size = Math.min(Math.max(1, Number(req.query.size) || BOOTSTRAP_COUNT), 5000);
  try {
    const url = `https://randomuser.me/api/?results=${size}&inc=name,gender,email,location,picture,phone,cell,dob&noinfo=true`;
    const r = await fetch(url);
    const j = await r.json();
    storedUsers = Array.isArray(j.results) ? j.results.slice() : [];
    res.json({ ok: true, stored: storedUsers.length });
  } catch (err) {
    console.error('refresh failed', err);
    res.status(500).json({ ok: false, error: String(err) });
  }
});

/** Start server after bootstrapping */
bootstrapData().then(() => {
  app.listen(PORT, () => {
    console.log(`Mock RandomUser API running at http://localhost:${PORT}/api`);
  });
});

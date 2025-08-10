// server.js
require('dotenv').config();
const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

const WEBHOOK = process.env.GSHEET_WEBHOOK_URL;
if (!WEBHOOK) {
  console.error('GSHEET_WEBHOOK_URL not set - exit.');
  process.exit(1);
}

// Basic CORS - in production restrict to your frontend origin
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.post('/subscribe', async (req, res) => {
  const { email, phone } = req.body || {};
  if (!email || typeof email !== 'string') return res.status(400).json({ error: 'Email required' });

  // Simple server-side sanity checks; extend as needed
  if (email.length > 254) return res.status(400).json({ error: 'Email too long' });

  try {
    // Forward to Google Apps Script webhook
    const r = await axios.post(WEBHOOK, { email, phone }, { headers: { 'Content-Type': 'application/json' }});
    // If the webhook returns success, forward success
    return res.status(200).json({ status: 'ok' });
  } catch (err) {
    console.error('Forward error', err.response ? err.response.data : err.message);
    return res.status(502).json({ error: 'Failed to forward to sheet' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));

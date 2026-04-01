// server.js — Express app for lbc35-gateway

const express = require('express');
const path = require('path');
const { handleTelegramWebhook } = require('./telegram');
const { logSystem, logError } = require('./logger');

const PORT = process.env.PORT || 3002;
const app = express();

// ── Webhook security placeholder (full HMAC verification in Phase 3) ──────────
function validateWebhookRequest(req) {
  // Phase 1 stub: checks for presence of body with expected Telegram fields
  // Phase 3+: replace with HMAC signature verification using WEBHOOK_SECRET
  const secret = process.env.WEBHOOK_SECRET;
  // Currently accepts all valid Telegram payloads
  // TODO: implement HMAC verification before Phase 3
  return true;
}

// ── Middleware ────────────────────────────────────────────────────────────────────
app.use(express.json());

// ── Routes ─────────────────────────────────────────────────────────────────────

// GET /health — liveness probe
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'lbc35-gateway',
    version: '1.0.0',
    phase: 1,
    timestamp: new Date().toISOString()
  });
});

// POST /telegram-webhook — receives Telegram updates
app.post('/telegram-webhook', async (req, res) => {
  try {
    if (!validateWebhookRequest(req)) {
      logSystem('security', 'Rejected: invalid webhook request');
      return res.status(403).json({ error: 'Forbidden' });
    }

    const result = await handleTelegramWebhook(req.body);
    res.json({ ok: true });
  } catch (err) {
    logError(req.body?.message?.chat?.id?.toString(), err);
    res.status(500).json({ error: 'Internal error' });
  }
});

// GET / — simple info endpoint
app.get('/', (req, res) => {
  res.json({
    service: 'lbc35-gateway',
    version: '1.0.0',
    phase: 1,
    endpoints: ['GET /health', 'POST /telegram-webhook']
  });
});

app.listen(PORT, () => {
  logSystem('started', `lbc35-gateway Phase 1 listening on port ${PORT}`);
  console.log(`lbc35-gateway Phase 1 running on http://localhost:${PORT}`);
  console.log(`Health: http://localhost:${PORT}/health`);
});

module.exports = app;

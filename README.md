# lbc35-gateway

Lightweight middleware between Telegram and LBC35 — routes messages, manages advisory modes, and logs events.

## Phase 1 Features
- Express.js server with `/health` and `/telegram-webhook`
- SQLite persistence for per-chat mode (NORMAL_MODE / PERPLEXITY_MODE)
- Trigger phrase detection
  - `"Let's use Perplexity"` → enables Perplexity mode
  - `"Stop using Perplexity now"` → returns to normal mode
- Event logging to `logs/events.log`
- Webhook security stub (full HMAC verification in Phase 3)

## Quick Start

```bash
cp .env.example .env
# Fill in TELEGRAM_BOT_TOKEN and WEBHOOK_SECRET
npm install
node src/index.js
```

## Environment Variables

| Variable | Required | Default |
|----------|----------|---------|
| `PORT` | No | `3002` |
| `TELEGRAM_BOT_TOKEN` | Yes | — |
| `WEBHOOK_SECRET` | Yes | — |
| `DATABASE_PATH` | No | `data/bot.db` |
| `PERPLEXITY_API_KEY` | Phase 2+ | — |

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Health check |
| `POST` | `/telegram-webhook` | Receives Telegram updates |
| `GET` | `/` | Service info |

## Phases

See [docs/phases.md](docs/phases.md) for the full roadmap.

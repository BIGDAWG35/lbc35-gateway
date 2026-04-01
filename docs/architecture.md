# lbc35-gateway — Architecture

## Overview
`lbc35-gateway` is a lightweight middleware that sits between Telegram and LBC35, routing messages and managing advisory modes. It currently handles mode switching and logging; future phases add Perplexity queries and approval routing.

## System Components

```
Telegram → webhook → server.js → telegram.js → modes.js → [db | logger]
                                    ↓
                              Perplexity mode (Phase 2+)
```

## Modes
- **NORMAL_MODE** — messages pass through to LBC35 normally
- **PERPLEXITY_MODE** — LBC35 routes to Perplexity advisory

## Triggers
| Trigger | Action |
|---------|--------|
| `"Let's use Perplexity"` | Switch chat to PERPLEXITY_MODE, reply with confirmation |
| `"Stop using Perplexity now"` | Switch chat to NORMAL_MODE, reply with confirmation |

## Data Flow
1. Telegram sends webhook POST to `/telegram-webhook`
2. `server.js` receives and passes to `telegram.js`
3. `telegram.js` extracts chat_id and text, logs event
4. `modes.js` checks triggers → updates mode in SQLite → sends reply
5. Phase 2+: PERPLEXITY_MODE routes to Perplexity API

## Persistence
- SQLite database: `data/bot.db`
- Table: `chat_modes(chat_id TEXT PRIMARY KEY, mode TEXT, updated_at DATETIME)`

## Logging
- All incoming messages, mode changes, and system events logged to `logs/events.log`
- Format: `[ISO timestamp] [event_type] chat_id: ... message: ...`

## Security (Phase 1 stub)
- `WEBHOOK_SECRET` env var holds the Telegram webhook token
- Phase 1: stub validates requests; full HMAC verification in Phase 3
- All env secrets in `.env`, never committed to GitHub

## Environment Variables
| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 3002) |
| `TELEGRAM_BOT_TOKEN` | Telegram bot API token |
| `WEBHOOK_SECRET` | Telegram webhook secret for request validation |
| `PERPLEXITY_API_KEY` | Perplexity API key (Phase 2+) |
| `DATABASE_PATH` | SQLite DB path (default: data/bot.db) |

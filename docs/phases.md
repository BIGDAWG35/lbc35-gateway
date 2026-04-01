# lbc35-gateway — Phases

## Phase 1 ✅ (Current)
- Node.js + Express skeleton with /health endpoint
- SQLite persistence for chat modes
- Telegram webhook handler
- NORMAL_MODE / PERPLEXITY_MODE switching
- Trigger phrase detection
- Event logging
- GitHub repo + issues + milestones
- Obsidian documentation

## Phase 2 — Perplexity Integration
- Perplexity API client
- Chat mode routing: PERPLEXITY_MODE → Perplexity API → reply to user
- Approval gating stub (placeholder for future)
- Response formatting from Perplexity

## Phase 3 — Approval Gating + State
- User approval before Perplexity queries execute
- Conversation context threading
- Retry/resume flow for interrupted sessions
- Enhanced error handling

## Phase 4 — LBC35 Execution Routing
- Route approved Perplexity answers back to LBC35 for execution
- Multi-bot coordination
- Advanced logging and audit trail
- Deployment and monitoring

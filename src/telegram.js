// telegram.js — Telegram webhook handler for lbc35-gateway

const { handleMessage } = require('./modes');
const { logMessage, logSystem, logError } = require('./logger');

async function handleTelegramWebhook(body) {
  try {
    // Telegram sends updates in different formats; handle both message and edited_message
    const update = body.message || body.edited_message || body.callback_query;

    if (!update || !update.chat || !update.text) {
      logSystem('ignored', 'non-text or unsupported update type');
      return { ok: true };
    }

    const chatId = update.chat.id.toString();
    const text = update.text;

    logMessage(chatId, text);

    const result = await handleMessage(chatId, text);

    if (result.reply) {
      await sendTelegramMessage(chatId, result.reply);
    }
    // Phase 2+: if no reply but PERPLEXITY_MODE, route to Perplexity

    return { ok: true, chatId, result };
  } catch (err) {
    logError(update?.chat?.id?.toString(), err);
    throw err;
  }
}

async function sendTelegramMessage(chatId, text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    logSystem('warning', 'TELEGRAM_BOT_TOKEN not set — skipping send');
    return;
  }

  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text })
  });

  if (!response.ok) {
    const err = await response.text();
    logError(chatId, `Telegram send failed: ${err}`);
  }

  return response.json();
}

module.exports = { handleTelegramWebhook, sendTelegramMessage };

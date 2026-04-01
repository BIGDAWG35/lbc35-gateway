// modes.js — Chat mode management and trigger detection for lbc35-gateway

const { getMode, setMode, logEvent } = require('./db');
const { logMessage, logModeChange, logError } = require('./logger');

const NORMAL_MODE = 'NORMAL_MODE';
const PERPLEXITY_MODE = 'PERPLEXITY_MODE';

const TRIGGER_ENABLE = "Let's use Perplexity";
const TRIGGER_DISABLE = 'Stop using Perplexity now';

const REPLY_ENABLE = 'Perplexity mode enabled. What should we ask Perplexity?';
const REPLY_DISABLE = 'Perplexity mode disabled. Returning to normal LBC35 workflow.';

function detectTrigger(text) {
  if (!text) return null;
  if (text.includes(TRIGGER_ENABLE)) return 'enable';
  if (text.includes(TRIGGER_DISABLE)) return 'disable';
  return null;
}

async function handleMessage(chatId, text) {
  const trigger = detectTrigger(text);
  const currentMode = await getMode(chatId);

  await logEvent('MESSAGE', chatId, text);

  if (trigger === 'enable' && currentMode !== PERPLEXITY_MODE) {
    await setMode(chatId, PERPLEXITY_MODE);
    await logEvent('MODE_CHANGE', chatId, `${NORMAL_MODE} → ${PERPLEXITY_MODE}`);
    logModeChange(chatId, NORMAL_MODE, PERPLEXITY_MODE);
    return { reply: REPLY_ENABLE, newMode: PERPLEXITY_MODE };
  }

  if (trigger === 'disable' && currentMode !== NORMAL_MODE) {
    await setMode(chatId, NORMAL_MODE);
    await logEvent('MODE_CHANGE', chatId, `${PERPLEXITY_MODE} → ${NORMAL_MODE}`);
    logModeChange(chatId, PERPLEXITY_MODE, NORMAL_MODE);
    return { reply: REPLY_DISABLE, newMode: NORMAL_MODE };
  }

  // No trigger — stay in current mode, pass through for Phase 2 routing
  return { reply: null, newMode: currentMode, trigger };
}

module.exports = {
  NORMAL_MODE,
  PERPLEXITY_MODE,
  TRIGGER_ENABLE,
  TRIGGER_DISABLE,
  detectTrigger,
  handleMessage
};

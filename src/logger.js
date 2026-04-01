// logger.js — Event logging for lbc35-gateway

const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(__dirname, '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'events.log');

function ensureLogDir() {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}

function log(eventType, chatId, message = '') {
  ensureLogDir();
  const timestamp = new Date().toISOString();
  const chatInfo = chatId ? `chat_id=${chatId}` : '';
  const msgInfo = message ? `message="${message}"` : '';
  const line = `[${timestamp}] [${eventType}] ${chatInfo} ${msgInfo}\n`.replace(/\s+/g, ' ').trim() + '\n';
  fs.appendFileSync(LOG_FILE, line);
  return line.trim();
}

// Convenience methods
function logMessage(chatId, text) {
  return log('MESSAGE', chatId, text);
}

function logModeChange(chatId, oldMode, newMode) {
  return log('MODE_CHANGE', chatId, `${oldMode} → ${newMode}`);
}

function logSystem(event, details = '') {
  return log('SYSTEM', null, `${event}${details ? ': ' + details : ''}`);
}

function logError(chatId, error) {
  return log('ERROR', chatId, String(error));
}

module.exports = {
  log,
  logMessage,
  logModeChange,
  logSystem,
  logError,
  LOG_FILE
};

// db.js — SQLite persistence for lbc35-gateway

const sqlite3 = require('sqlite3');
const path = require('path');

const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, '..', 'data', 'bot.db');

const db = new sqlite3.Database(DB_PATH);

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS chat_modes (
    chat_id TEXT PRIMARY KEY,
    mode TEXT NOT NULL DEFAULT 'NORMAL_MODE',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS events_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    event_type TEXT,
    chat_id TEXT,
    message TEXT
  )`);
});

function getMode(chatId) {
  return new Promise((resolve, reject) => {
    db.get('SELECT mode FROM chat_modes WHERE chat_id = ?', [chatId], (err, row) => {
      if (err) return reject(err);
      resolve(row ? row.mode : 'NORMAL_MODE');
    });
  });
}

function setMode(chatId, mode) {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO chat_modes (chat_id, mode, updated_at)
       VALUES (?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(chat_id) DO UPDATE SET mode = ?, updated_at = CURRENT_TIMESTAMP`,
      [chatId, mode, mode],
      function(err) {
        if (err) return reject(err);
        resolve({ chatId, mode });
      }
    );
  });
}

function logEvent(eventType, chatId, message) {
  return new Promise((resolve, reject) => {
    db.run(
      'INSERT INTO events_log (event_type, chat_id, message) VALUES (?, ?, ?)',
      [eventType, chatId, message || null],
      function(err) {
        if (err) return reject(err);
        resolve({ id: this.lastID });
      }
    );
  });
}

function close() {
  return new Promise((resolve) => {
    db.close(() => resolve());
  });
}

module.exports = { db, getMode, setMode, logEvent, close };

import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabaseSync("eqarz2.db");

export const initDB = async () => {
  await db.execAsync(`
  CREATE TABLE IF NOT EXISTS debts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    amount REAL NOT NULL,
    phone TEXT,
    date TEXT,
    isArchived INTEGER DEFAULT 0
    );
  `);

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      debt_id INTEGER,
      amount REAL,
      type TEXT, -- '+' yoki '-'
      date TEXT,
      FOREIGN KEY (debt_id) REFERENCES debts (id) ON DELETE CASCADE
    );
  `);

  await db.execAsync(`
    CREATE INDEX IF NOT EXISTS idx_debts_name ON debts(name);
    CREATE INDEX IF NOT EXISTS idx_debts_phone ON debts(phone);
  `);

  await db.execAsync(`PRAGMA journal_mode = WAL;`);
  await db.execAsync(`PRAGMA busy_timeout = 5000;`);
};

export default db;
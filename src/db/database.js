import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabaseSync("eqarz.db");

export const initDB = () => {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS debts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      amount REAL NOT NULL,
      phone TEXT,
      date TEXT
    );
  `);

  db.execSync(`
    CREATE INDEX IF NOT EXISTS idx_debts_name ON debts(name);
    CREATE INDEX IF NOT EXISTS idx_debts_phone ON debts(phone);
  `);
};

export default db;
import * as SQLite from 'expo-sqlite';
import type { Transaction, Account, Category, CategorySpend, MonthlySummary } from './schema';
import { CATEGORIES } from '../constants';

// ─── Database Instance ───
let db: SQLite.SQLiteDatabase;

const getDb = (): SQLite.SQLiteDatabase => {
  if (!db) {
    db = SQLite.openDatabaseSync('paisa_tracker.db');
  }
  return db;
};

// ─── Init Database ───
export const initDatabase = async (): Promise<void> => {
  const database = getDb();

  database.execSync(`
    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'savings',
      last_4_digits TEXT,
      balance REAL NOT NULL DEFAULT 0,
      color TEXT NOT NULL DEFAULT '#6366f1',
      icon TEXT NOT NULL DEFAULT '🏦',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      icon_emoji TEXT NOT NULL DEFAULT '📦',
      color_hex TEXT NOT NULL DEFAULT '#94a3b8',
      monthly_budget REAL NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      merchant TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'other',
      account_id TEXT,
      upi_app TEXT,
      direction TEXT NOT NULL DEFAULT 'debit',
      raw_sms TEXT,
      upi_ref TEXT,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (account_id) REFERENCES accounts(id),
      FOREIGN KEY (category) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS ai_cache (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      month INTEGER NOT NULL,
      year INTEGER NOT NULL,
      advice TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Seed categories if empty
  const catCount = database.getFirstSync<{ count: number }>('SELECT COUNT(*) as count FROM categories');
  if (catCount && catCount.count === 0) {
    for (const cat of CATEGORIES) {
      database.runSync(
        'INSERT INTO categories (id, name, icon_emoji, color_hex, monthly_budget) VALUES (?, ?, ?, ?, 0)',
        [cat.id, cat.name, cat.icon, cat.color]
      );
    }
  }
};

// ─── Seed Sample Data (first run only) ───
export const seedSampleData = async (): Promise<void> => {
  const database = getDb();

  const txCount = database.getFirstSync<{ count: number }>('SELECT COUNT(*) as count FROM transactions');
  if (txCount && txCount.count > 0) return; // Already has data

  const accCount = database.getFirstSync<{ count: number }>('SELECT COUNT(*) as count FROM accounts');
  if (accCount && accCount.count > 0) return;

  // Add sample account
  database.runSync(
    'INSERT INTO accounts (id, name, type, last_4_digits, balance, color, icon) VALUES (?, ?, ?, ?, ?, ?, ?)',
    ['acc_sbi_1234', 'SBI Savings', 'savings', '1234', 76820.50, '#2563eb', '🏦']
  );

  // Add sample transactions
  const sampleTx: Array<[string, number, string, string, string, string, string | null, string, string | null, string | null]> = [
    ['tx_001', 500, '2025-01-15', 'Swiggy', 'food', 'acc_sbi_1234', 'gpay', 'debit', '501234567890', null],
    ['tx_002', 1200, '2025-01-20', 'Amazon Pay', 'shopping', 'acc_sbi_1234', 'upi', 'debit', '601234567890', null],
    ['tx_003', 250, '2025-01-10', 'Zomato', 'food', 'acc_sbi_1234', 'upi', 'debit', '701234567890', null],
    ['tx_004', 35000, '2025-01-01', 'Company Salary', 'salary', 'acc_sbi_1234', null, 'credit', null, null],
    ['tx_005', 99, '2025-01-05', 'Netflix', 'entertainment', 'acc_sbi_1234', 'gpay', 'debit', '801234567890', null],
    ['tx_006', 450, '2025-01-12', 'BigBasket', 'groceries', 'acc_sbi_1234', 'phonepe', 'debit', '901234567890', null],
    ['tx_007', 5000, '2025-01-18', 'Rahul Sharma', 'transfer', 'acc_sbi_1234', 'upi', 'credit', '111234567890', null],
    ['tx_008', 2500, '2025-01-22', 'Uber', 'transport', 'acc_sbi_1234', 'gpay', 'debit', '121234567890', null],
    ['tx_009', 1500, '2025-01-25', 'Flipkart', 'shopping', 'acc_sbi_1234', 'upi', 'debit', '131234567890', null],
    ['tx_010', 800, '2025-01-28', 'Airtel', 'bills', 'acc_sbi_1234', 'paytm', 'debit', '141234567890', null],
  ];

  for (const tx of sampleTx) {
    database.runSync(
      'INSERT INTO transactions (id, amount, date, merchant, category, account_id, upi_app, direction, upi_ref, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      tx
    );
  }
};

// ─── Account Operations ───
export const dbGetAccounts = (): Account[] => {
  const database = getDb();
  return database.getAllSync<Account>('SELECT * FROM accounts ORDER BY created_at DESC');
};

export const dbAddAccount = (account: Account): void => {
  const database = getDb();
  database.runSync(
    'INSERT INTO accounts (id, name, type, last_4_digits, balance, color, icon) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [account.id, account.name, account.type, account.last_4_digits, account.balance, account.color, account.icon]
  );
};

export const dbUpdateAccount = (account: Account): void => {
  const database = getDb();
  database.runSync(
    'UPDATE accounts SET name = ?, type = ?, last_4_digits = ?, balance = ?, color = ?, icon = ? WHERE id = ?',
    [account.name, account.type, account.last_4_digits, account.balance, account.color, account.icon, account.id]
  );
};

export const dbDeleteAccount = (id: string): void => {
  const database = getDb();
  database.runSync('DELETE FROM accounts WHERE id = ?', [id]);
};

// ─── Transaction Operations ───
export const dbGetTransactions = (): Transaction[] => {
  const database = getDb();
  return database.getAllSync<Transaction>('SELECT * FROM transactions ORDER BY date DESC, created_at DESC');
};

export const dbAddTransaction = (tx: Transaction): void => {
  const database = getDb();
  database.runSync(
    'INSERT INTO transactions (id, amount, date, merchant, category, account_id, upi_app, direction, raw_sms, upi_ref, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [tx.id, tx.amount, tx.date, tx.merchant, tx.category, tx.account_id, tx.upi_app, tx.direction, tx.raw_sms, tx.upi_ref, tx.notes]
  );
};

export const dbDeleteTransaction = (id: string): void => {
  const database = getDb();
  database.runSync('DELETE FROM transactions WHERE id = ?', [id]);
};

// ─── Category Operations ───
export const dbGetCategories = (): Category[] => {
  const database = getDb();
  return database.getAllSync<Category>('SELECT * FROM categories ORDER BY name');
};

export const dbUpdateCategoryBudget = (id: string, budget: number): void => {
  const database = getDb();
  database.runSync('UPDATE categories SET monthly_budget = ? WHERE id = ?', [budget, id]);
};

// ─── Report Queries ───
export const dbGetCategorySpend = (startDate: string, endDate: string): CategorySpend[] => {
  const database = getDb();
  return database.getAllSync<CategorySpend>(
    `SELECT category, COALESCE(SUM(amount), 0) as total
     FROM transactions
     WHERE direction = 'debit' AND date >= ? AND date <= ?
     GROUP BY category
     ORDER BY total DESC`,
    [startDate, endDate]
  );
};

export const dbGetLast6MonthsSummary = (): MonthlySummary[] => {
  const database = getDb();
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const startDate = sixMonthsAgo.toISOString().split('T')[0];

  return database.getAllSync<MonthlySummary>(
    `SELECT
       SUBSTR(date, 6, 2) as month,
       SUBSTR(date, 1, 4) as year,
       COALESCE(SUM(amount), 0) as total
     FROM transactions
     WHERE direction = 'debit' AND date >= ?
     GROUP BY SUBSTR(date, 1, 7)
     ORDER BY year, month`,
    [startDate]
  );
};

// ─── AI Cache ───
export const dbGetAICache = (month: number, year: number): string | null => {
  const database = getDb();
  const row = database.getFirstSync<{ advice: string; created_at: string }>(
    'SELECT advice, created_at FROM ai_cache WHERE month = ? AND year = ? ORDER BY id DESC LIMIT 1',
    [month, year]
  );
  if (!row) return null;
  // Check if older than 7 days
  const cacheDate = new Date(row.created_at);
  const now = new Date();
  const diffDays = (now.getTime() - cacheDate.getTime()) / (1000 * 60 * 60 * 24);
  if (diffDays > 7) return null;
  return row.advice;
};

export const dbSaveAICache = (month: number, year: number, advice: string): void => {
  const database = getDb();
  database.runSync(
    'INSERT INTO ai_cache (month, year, advice) VALUES (?, ?, ?)',
    [month, year, advice]
  );
};

// ─── Total Balance ───
export const dbGetTotalBalance = (): number => {
  const database = getDb();
  const row = database.getFirstSync<{ total: number }>('SELECT COALESCE(SUM(balance), 0) as total FROM accounts');
  return row?.total ?? 0;
};

// ─── Database Types ───

export interface Transaction {
  id: string;
  amount: number;
  date: string;           // YYYY-MM-DD
  merchant: string;
  category: string;       // category id from CATEGORIES
  account_id: string;
  upi_app: string | null;
  direction: 'debit' | 'credit';
  raw_sms: string | null;
  upi_ref: string | null;
  notes: string | null;
  created_at?: string;
}

export interface Account {
  id: string;
  name: string;           // e.g. "SBI Savings"
  type: 'savings' | 'current' | 'wallet' | 'credit_card';
  last_4_digits: string;  // e.g. "1234"
  balance: number;
  color: string;          // hex color for display
  icon: string;           // emoji icon
  created_at?: string;
}

export interface Category {
  id: string;
  name: string;
  icon_emoji: string;
  color_hex: string;
  monthly_budget: number;  // 0 = no budget set
}

export interface ParsedSMS {
  amount: number;
  date: Date;
  merchant: string | null;
  direction: 'debit' | 'credit';
  upiApp: string;
  upiRef: string | null;
  rawSms: string;
  last4Digits: string | null;
}

export interface CategorySpend {
  category: string;
  total: number;
}

export interface MonthlySummary {
  month: string;
  year: string;
  total: number;
}

export interface Filters {
  category: string | null;
  dateRange: { start: string; end: string } | null;
  direction: 'all' | 'debit' | 'credit';
}

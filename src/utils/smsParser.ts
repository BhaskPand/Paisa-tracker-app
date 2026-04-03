import type { ParsedSMS } from '../database/schema';
import { MERCHANT_CATEGORY_MAP } from '../constants';

// ─── Generate Unique ID ───
export const generateId = (): string => {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// ─── Format Amount ───
export const formatAmount = (amount: number): string => {
  return '₹' + amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

export const formatAmountShort = (amount: number): string => {
  if (amount >= 10000000) return '₹' + (amount / 10000000).toFixed(1) + 'Cr';
  if (amount >= 100000) return '₹' + (amount / 100000).toFixed(1) + 'L';
  if (amount >= 1000) return '₹' + (amount / 1000).toFixed(1) + 'K';
  return '₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 0 });
};

// ─── Get Current Month Range ───
export const getCurrentMonthRange = (): { start: string; end: string } => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const start = new Date(year, month, 1).toISOString().split('T')[0];
  const end = new Date(year, month + 1, 0).toISOString().split('T')[0];
  return { start, end };
};

// ─── Auto-Categorize by Merchant ───
export const autoCategory = (merchant: string, direction: 'debit' | 'credit'): string => {
  if (direction === 'credit') return 'salary';

  const lower = merchant.toLowerCase();
  for (const [keyword, catId] of Object.entries(MERCHANT_CATEGORY_MAP)) {
    if (lower.includes(keyword)) return catId;
  }
  return 'other';
};

// ─── Parse SMS ───
// Supports: SBI, HDFC, ICICI, Axis, Kotak, GPay, PhonePe, Paytm, and generic UPI formats
export const parseSMS = (sms: string): ParsedSMS | null => {
  if (!sms || sms.trim().length < 20) return null;

  const text = sms.trim();
  let amount: number | null = null;
  let direction: 'debit' | 'credit' = 'debit';
  let merchant: string | null = null;
  let upiRef: string | null = null;
  let last4Digits: string | null = null;
  let date: Date = new Date();
  let upiApp = 'upi';

  // Detect direction
  if (/credited|received|credit/i.test(text)) {
    direction = 'credit';
  } else if (/debited|sent|paid|debit|spent|withdrawn/i.test(text)) {
    direction = 'debit';
  }

  // Extract amount — multiple patterns
  const amountPatterns = [
    /(?:Rs\.?|INR|₹)\s*([\d,]+(?:\.\d{1,2})?)/i,
    /(?:amount|amt)\s*(?:of)?\s*(?:Rs\.?|INR|₹)?\s*([\d,]+(?:\.\d{1,2})?)/i,
    /([\d,]+(?:\.\d{1,2})?)\s*(?:has been|is|was)/i,
  ];
  for (const pattern of amountPatterns) {
    const match = text.match(pattern);
    if (match) {
      amount = parseFloat(match[1].replace(/,/g, ''));
      break;
    }
  }

  if (!amount || amount <= 0) return null;

  // Extract last 4 digits of account
  const accMatch = text.match(/(?:A\/c|a\/c|account|acct).*?(?:XX|xx|X{2}|\*{2,})(\d{4})/i);
  if (accMatch) last4Digits = accMatch[1];

  // Extract UPI reference
  const upiRefMatch = text.match(/(?:UPI\s*(?:Ref|ref|REF)\.?\s*:?\s*)(\d{8,12})/i);
  if (upiRefMatch) upiRef = upiRefMatch[1];

  // Extract merchant/recipient
  const merchantPatterns = [
    /(?:to|from)\s+([A-Za-z][A-Za-z0-9\s&._-]{1,40}?)(?:\s+(?:via|on|\.|\s*-\s*|UPI|Ref|Avl|Bal))/i,
    /(?:Txn to|paid to|sent to|received from|from)\s+([A-Za-z][A-Za-z0-9\s&._-]{1,40}?)(?:\s*\.|$)/i,
  ];
  for (const pattern of merchantPatterns) {
    const match = text.match(pattern);
    if (match) {
      merchant = match[1].trim();
      break;
    }
  }

  // Detect UPI app
  if (/google pay|gpay/i.test(text)) upiApp = 'gpay';
  else if (/phonepe/i.test(text)) upiApp = 'phonepe';
  else if (/paytm/i.test(text)) upiApp = 'paytm';
  else if (/bhim/i.test(text)) upiApp = 'bhim';

  // Extract date
  const datePatterns = [
    /(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/,
    /(\d{1,2})[-\/](\d{1,2})[-\/](\d{2})(?!\d)/,
  ];
  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match) {
      const day = parseInt(match[1]);
      const month = parseInt(match[2]) - 1;
      const yearStr = match[3];
      const year = yearStr.length === 2 ? 2000 + parseInt(yearStr) : parseInt(yearStr);
      const parsed = new Date(year, month, day);
      if (!isNaN(parsed.getTime())) {
        date = parsed;
        break;
      }
    }
  }

  return {
    amount,
    date,
    merchant,
    direction,
    upiApp,
    upiRef,
    rawSms: text,
    last4Digits,
  };
};

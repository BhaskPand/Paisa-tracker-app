// ─── Gemini API Key ───
// Get your free key from: https://aistudio.google.com
// Click "Get API Key" → "Create API key in new project" → paste below
export const GEMINI_API_KEY = 'AIzaSyAIDfepQCB8pPxAumFAxS1A2t0TKbgrNEc';

// ─── App Strings ───
export const STRINGS = {
  appName: 'Paisa Tracker',
  currency: '₹',
  aiAdvisorError: 'Could not get AI advice. Please check your API key and try again.',
  aiAdvisorCached: '📌 Cached from earlier this week — tap Refresh for fresh advice.',
  noTransactions: 'No transactions yet',
  noAccounts: 'No accounts yet',
  importSuccess: 'Transactions imported successfully!',
  exportSuccess: 'CSV exported successfully!',
  deleteConfirm: 'Are you sure you want to delete this transaction?',
  budgetWarning: "You've reached 80% of your budget for",
};

// ─── Categories ───
export interface CategoryDef {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export const CATEGORIES: CategoryDef[] = [
  { id: 'food', name: 'Food & Dining', icon: '🍔', color: '#f97316' },
  { id: 'groceries', name: 'Groceries', icon: '🛒', color: '#22c55e' },
  { id: 'transport', name: 'Transport', icon: '🚕', color: '#3b82f6' },
  { id: 'shopping', name: 'Shopping', icon: '🛍️', color: '#ec4899' },
  { id: 'entertainment', name: 'Entertainment', icon: '🎬', color: '#8b5cf6' },
  { id: 'bills', name: 'Bills & Utilities', icon: '📱', color: '#06b6d4' },
  { id: 'health', name: 'Health & Fitness', icon: '💊', color: '#14b8a6' },
  { id: 'education', name: 'Education', icon: '📚', color: '#6366f1' },
  { id: 'rent', name: 'Rent & Housing', icon: '🏠', color: '#a855f7' },
  { id: 'travel', name: 'Travel', icon: '✈️', color: '#0ea5e9' },
  { id: 'investment', name: 'Investment', icon: '📈', color: '#10b981' },
  { id: 'salary', name: 'Salary & Income', icon: '💰', color: '#22c55e' },
  { id: 'transfer', name: 'Transfer', icon: '🔄', color: '#64748b' },
  { id: 'other', name: 'Other', icon: '📦', color: '#94a3b8' },
];

// ─── Sample SMS for Testing ───
export const SAMPLE_SMS: string[] = [
  'Rs.500.00 debited from A/c XX1234 on 15-01-2025 by UPI ref 501234567890. Txn to SWIGGY. -SBI',
  'INR 1,200.00 sent from HDFC Bank A/c XX5678 to merchant AMAZON PAY via UPI on 20-01-2025. UPI Ref: 601234567890.',
  'Dear Customer, Rs 250.00 has been debited from your A/c XX9012 on 10-01-2025 via UPI Ref 701234567890 to ZOMATO. Avl Bal: Rs 45,000.00 -ICICI Bank',
  'You have received Rs.35,000.00 in your A/c XX1234 from COMPANY SALARY via NEFT on 01-01-2025. Avl Bal: Rs 76,820.50 -SBI',
  'Rs 99.00 paid to NETFLIX via Google Pay from A/c XX1234 on 05-01-2025. UPI Ref 801234567890.',
  'INR 450 debited from A/c XX5678 for PhonePe txn to BIGBASKET on 12-01-2025. UPI Ref: 901234567890. Bal: INR 23,500',
  'Your A/c XX9012 is credited with INR 5,000.00 by UPI ref 111234567890 from RAHUL SHARMA on 18-01-2025. -Axis Bank',
];

// ─── Merchant → Category Auto-Mapping ───
export const MERCHANT_CATEGORY_MAP: Record<string, string> = {
  // Food
  'swiggy': 'food', 'zomato': 'food', 'dominos': 'food', 'mcdonalds': 'food',
  'kfc': 'food', 'pizza hut': 'food', 'burger king': 'food', 'subway': 'food',
  'starbucks': 'food', 'dunkin': 'food', 'cafe': 'food', 'restaurant': 'food',
  'dhaba': 'food', 'biryani': 'food', 'chai': 'food',
  // Groceries
  'bigbasket': 'groceries', 'blinkit': 'groceries', 'zepto': 'groceries',
  'dmart': 'groceries', 'more': 'groceries', 'reliance fresh': 'groceries',
  'instamart': 'groceries', 'jiomart': 'groceries', 'grofers': 'groceries',
  // Transport
  'uber': 'transport', 'ola': 'transport', 'rapido': 'transport',
  'irctc': 'transport', 'metro': 'transport', 'fuel': 'transport',
  'petrol': 'transport', 'diesel': 'transport', 'parking': 'transport',
  'fastag': 'transport', 'toll': 'transport',
  // Shopping
  'amazon': 'shopping', 'flipkart': 'shopping', 'myntra': 'shopping',
  'ajio': 'shopping', 'nykaa': 'shopping', 'meesho': 'shopping',
  'snapdeal': 'shopping', 'tatacliq': 'shopping', 'croma': 'shopping',
  // Entertainment
  'netflix': 'entertainment', 'hotstar': 'entertainment', 'spotify': 'entertainment',
  'prime video': 'entertainment', 'youtube': 'entertainment', 'bookmyshow': 'entertainment',
  'pvr': 'entertainment', 'inox': 'entertainment', 'sony liv': 'entertainment',
  'zee5': 'entertainment', 'jio cinema': 'entertainment',
  // Bills
  'airtel': 'bills', 'jio': 'bills', 'vi': 'bills', 'bsnl': 'bills',
  'electricity': 'bills', 'water bill': 'bills', 'gas bill': 'bills',
  'broadband': 'bills', 'wifi': 'bills', 'insurance': 'bills',
  // Health
  'apollo': 'health', 'pharmeasy': 'health', 'netmeds': 'health',
  '1mg': 'health', 'practo': 'health', 'gym': 'health', 'hospital': 'health',
  'medical': 'health', 'pharmacy': 'health',
  // Education
  'udemy': 'education', 'coursera': 'education', 'unacademy': 'education',
  'byju': 'education', 'school': 'education', 'college': 'education',
  'tuition': 'education', 'books': 'education',
  // Rent
  'rent': 'rent', 'housing': 'rent', 'maintenance': 'rent',
  // Travel
  'makemytrip': 'travel', 'goibibo': 'travel', 'cleartrip': 'travel',
  'yatra': 'travel', 'oyo': 'travel', 'airbnb': 'travel', 'hotel': 'travel',
  // Investment
  'zerodha': 'investment', 'groww': 'investment', 'upstox': 'investment',
  'mutual fund': 'investment', 'sip': 'investment', 'stock': 'investment',
  // Salary / Income keywords
  'salary': 'salary', 'neft': 'salary', 'credit received': 'salary',
};

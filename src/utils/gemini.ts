import { GEMINI_API_KEY } from '../constants';
import { dbGetAICache, dbSaveAICache } from '../database/db';

interface CategoryData {
  category: string;
  total: number;
  label: string;
}

interface AIAdviceResult {
  advice: string;
  fromCache: boolean;
}

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

export const getAIAdvice = async (
  categories: CategoryData[],
  totalExpense: number,
  totalIncome: number,
  month: number,
  year: number,
  force: boolean = false,
): Promise<AIAdviceResult> => {
  // Check cache first (unless forced refresh)
  if (!force) {
    const cached = dbGetAICache(month, year);
    if (cached) {
      return { advice: cached, fromCache: true };
    }
  }

  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
    throw new Error('Please add your Gemini API key in src/constants/index.ts');
  }

  const categoryBreakdown = categories
    .map(c => `${c.label}: ₹${c.total.toLocaleString('en-IN')}`)
    .join('\n');

  const prompt = `You are a friendly Indian personal finance advisor. Analyze this monthly spending and give actionable advice in 3-4 short bullet points. Be specific with numbers and percentages. Use ₹ for currency.

Monthly Summary (${getMonthName(month)} ${year}):
- Total Income: ₹${totalIncome.toLocaleString('en-IN')}
- Total Expenses: ₹${totalExpense.toLocaleString('en-IN')}
- Savings Rate: ${totalIncome > 0 ? ((1 - totalExpense / totalIncome) * 100).toFixed(1) : 0}%

Spending by Category:
${categoryBreakdown || 'No spending data yet'}

Rules:
- Keep it under 200 words
- Be encouraging but honest
- Suggest specific savings targets
- Compare to Indian averages when relevant
- Use bullet points (•) for each tip
- End with a motivational one-liner`;

  try {
    const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 500,
        },
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      console.error('Gemini API error:', response.status, errBody);
      throw new Error(`Gemini API error (${response.status}). Check your API key and enable Generative Language API in Google Cloud.`);
    }

    const data = await response.json();
    const advice = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!advice) {
      throw new Error('No advice received from Gemini API');
    }

    // Cache the result
    dbSaveAICache(month, year, advice);

    return { advice, fromCache: false };
  } catch (error: any) {
    if (error.message?.includes('Gemini API error')) throw error;
    throw new Error('Network error. Please check your internet connection and try again.');
  }
};

const getMonthName = (month: number): string => {
  const months = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  return months[month - 1] || 'Unknown';
};

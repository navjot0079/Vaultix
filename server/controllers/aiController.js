import { GoogleGenerativeAI } from '@google/generative-ai';
import Expense from '../models/Expense.js';
import Income from '../models/Income.js';
import Budget from '../models/Budget.js';
import SavingsGoal from '../models/SavingsGoal.js';

// @desc    Generate AI financial insights
// @route   GET /api/ai-insights
// @access  Private
export const generateInsights = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    // Gather user financial data
    const [expenses, incomes, budgets, goals] = await Promise.all([
      Expense.find({ userId, date: { $gte: startOfMonth, $lte: endOfMonth } }).lean(),
      Income.find({ userId, date: { $gte: startOfMonth, $lte: endOfMonth } }).lean(),
      Budget.find({ userId, month: now.getMonth() + 1, year: now.getFullYear() }).lean(),
      SavingsGoal.find({ userId }).lean(),
    ]);

    const totalExpense = expenses.reduce((s, e) => s + e.amount, 0);
    const totalIncome = incomes.reduce((s, i) => s + i.amount, 0);
    const totalBudget = budgets.reduce((s, b) => s + b.amount, 0);

    const categoryBreakdown = {};
    expenses.forEach((e) => {
      categoryBreakdown[e.category] = (categoryBreakdown[e.category] || 0) + e.amount;
    });

    const savingsSummary = goals.map((g) => ({
      name: g.name,
      target: g.targetAmount,
      current: g.currentAmount,
      percent: g.targetAmount > 0 ? Math.round((g.currentAmount / g.targetAmount) * 100) : 0,
    }));

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key') {
      // Return mock insights when no API key configured
      return res.status(200).json({
        success: true,
        data: {
          insights: getMockInsights(totalIncome, totalExpense, totalBudget, categoryBreakdown, savingsSummary),
          generatedAt: new Date().toISOString(),
          isDemo: true,
        },
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `You are a premium personal finance advisor for the app "Vaultix". Analyze the following financial data for ${now.toLocaleString('en-IN', { month: 'long', year: 'numeric' })} and provide actionable, personalized insights.

FINANCIAL DATA:
- Total Income: ₹${totalIncome.toLocaleString()}
- Total Expenses: ₹${totalExpense.toLocaleString()}
- Net Savings: ₹${(totalIncome - totalExpense).toLocaleString()}
- Total Budget Set: ₹${totalBudget.toLocaleString()}
- Budget Remaining: ₹${(totalBudget - totalExpense).toLocaleString()}

EXPENSE BREAKDOWN BY CATEGORY:
${Object.entries(categoryBreakdown).map(([cat, amt]) => `  - ${cat}: ₹${amt.toLocaleString()}`).join('\n') || '  No expenses recorded yet.'}

SAVINGS GOALS:
${savingsSummary.map((g) => `  - ${g.name}: ₹${g.current.toLocaleString()} / ₹${g.target.toLocaleString()} (${g.percent}%)`).join('\n') || '  No savings goals set.'}

Respond in valid JSON with this exact structure:
{
  "summary": "A 2-3 sentence overview of the user's financial health this month.",
  "score": <number 1-100 representing overall financial health>,
  "tips": [
    { "title": "Short title", "description": "Actionable advice (1-2 sentences)", "type": "saving|spending|budget|goal" }
  ],
  "warnings": [
    { "title": "Warning title", "description": "What needs attention", "severity": "low|medium|high" }
  ],
  "topCategory": "The highest expense category name",
  "savingsRate": <percentage of income saved>
}

Provide 4-6 tips and 1-3 warnings. Be specific and refer to actual numbers.`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Parse JSON from response (handle markdown code blocks)
    let parsed;
    try {
      const jsonMatch = responseText.match(/```json\s*([\s\S]*?)\s*```/) || responseText.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : responseText);
    } catch {
      parsed = {
        summary: responseText.substring(0, 300),
        score: 70,
        tips: [{ title: 'Review your finances', description: responseText.substring(0, 200), type: 'spending' }],
        warnings: [],
        topCategory: Object.keys(categoryBreakdown)[0] || 'N/A',
        savingsRate: totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0,
      };
    }

    res.status(200).json({
      success: true,
      data: {
        insights: parsed,
        generatedAt: new Date().toISOString(),
        isDemo: false,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Ask AI a financial question
// @route   POST /api/ai-insights/ask
// @access  Private
export const askQuestion = async (req, res, next) => {
  try {
    const { question } = req.body;
    if (!question) {
      return res.status(400).json({ success: false, message: 'Question is required.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key') {
      return res.status(200).json({
        success: true,
        data: {
          answer: "I'm currently in demo mode. To get personalized AI advice, please configure your Gemini API key in the server settings. In the meantime, here's a general tip: Track every expense, no matter how small. Small expenses add up over time and are often the easiest to reduce!",
          isDemo: true,
        },
      });
    }

    const userId = req.user._id;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [expenses, incomes] = await Promise.all([
      Expense.find({ userId, date: { $gte: startOfMonth } }).lean(),
      Income.find({ userId, date: { $gte: startOfMonth } }).lean(),
    ]);

    const totalExpense = expenses.reduce((s, e) => s + e.amount, 0);
    const totalIncome = incomes.reduce((s, i) => s + i.amount, 0);

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `You are a helpful financial advisor chatbot for Vaultix, a personal finance app.

User's current month context:
- Total income: ₹${totalIncome.toLocaleString()}
- Total expenses: ₹${totalExpense.toLocaleString()}
- Net: ₹${(totalIncome - totalExpense).toLocaleString()}

User's question: "${question}"

Provide a helpful, concise answer (2-4 sentences). Be friendly and specific. Use Indian Rupee (₹) for any amounts.`;

    const result = await model.generateContent(prompt);
    const answer = result.response.text();

    res.status(200).json({
      success: true,
      data: { answer, isDemo: false },
    });
  } catch (error) {
    next(error);
  }
};

function getMockInsights(totalIncome, totalExpense, totalBudget, categoryBreakdown, savingsSummary) {
  const savingsRate = totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0;
  const topCategory = Object.entries(categoryBreakdown).sort((a, b) => b[1] - a[1])[0];

  return {
    summary: totalIncome > 0
      ? `This month you've earned ₹${totalIncome.toLocaleString()} and spent ₹${totalExpense.toLocaleString()}, saving ${savingsRate}% of your income. ${savingsRate >= 20 ? 'Great job maintaining a healthy savings rate!' : 'Consider finding ways to increase your savings rate to at least 20%.'}`
      : 'Start tracking your income and expenses to get personalized financial insights. Add some transactions to see your financial health score!',
    score: totalIncome > 0 ? Math.min(100, Math.max(20, savingsRate + 40)) : 50,
    tips: [
      { title: '50/30/20 Rule', description: 'Allocate 50% of income to needs, 30% to wants, and 20% to savings for a balanced financial life.', type: 'budget' },
      { title: 'Emergency Fund', description: 'Build an emergency fund covering 3-6 months of expenses before focusing on other savings goals.', type: 'saving' },
      { title: 'Track Daily', description: 'Log expenses daily to maintain awareness of your spending patterns and avoid budget overruns.', type: 'spending' },
      { title: 'Review Subscriptions', description: 'Audit your recurring subscriptions and cancel any you haven\'t used in the last 30 days.', type: 'spending' },
      { title: 'Automate Savings', description: 'Set up automatic transfers to your savings goals on payday to ensure consistent progress.', type: 'goal' },
    ],
    warnings: totalBudget > 0 && totalExpense > totalBudget * 0.8
      ? [{ title: 'Budget Alert', description: `You've spent ${Math.round((totalExpense / totalBudget) * 100)}% of your monthly budget. Consider slowing down non-essential spending.`, severity: 'high' }]
      : [{ title: 'Set Budgets', description: 'Create category budgets to better track and control your spending habits.', severity: 'low' }],
    topCategory: topCategory ? topCategory[0] : 'N/A',
    savingsRate,
  };
}

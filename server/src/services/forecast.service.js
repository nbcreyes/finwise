import Transaction from '../models/Transaction.js';
import Account from '../models/Account.js';

const getDailyHistory = async (userId, days = 60) => {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const transactions = await Transaction.find({
    user: userId,
    date: { $gte: since },
    type: { $in: ['income', 'expense'] },
  }).sort({ date: 1 });

  const dailyMap = {};
  for (const tx of transactions) {
    const key = tx.date.toISOString().split('T')[0];
    if (!dailyMap[key]) dailyMap[key] = { income: 0, expense: 0 };
    const amt = tx.amountInPHP || tx.amount;
    if (tx.type === 'income') dailyMap[key].income += amt;
    if (tx.type === 'expense') dailyMap[key].expense += amt;
  }

  return dailyMap;
};

const computeAverages = (dailyMap) => {
  const days = Object.values(dailyMap);
  if (days.length === 0) return { avgIncome: 0, avgExpense: 0 };
  const totalIncome = days.reduce((s, d) => s + d.income, 0);
  const totalExpense = days.reduce((s, d) => s + d.expense, 0);
  return {
    avgIncome: totalIncome / days.length,
    avgExpense: totalExpense / days.length,
  };
};

const buildForecast = async (userId, days = 30) => {
  const accounts = await Account.find({ user: userId, isActive: true, includeInTotal: true });
  const startBalance = accounts.reduce((s, a) => s + (a.balanceInPHP || 0), 0);

  const history = await getDailyHistory(userId, 60);
  const { avgIncome, avgExpense } = computeAverages(history);
  const dailyNet = avgIncome - avgExpense;

  const forecast = [];
  let running = startBalance;
  const today = new Date();

  for (let i = 1; i <= days; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    running += dailyNet;
    forecast.push({
      date: date.toISOString().split('T')[0],
      projectedBalance: parseFloat(running.toFixed(2)),
      income: parseFloat(avgIncome.toFixed(2)),
      expense: parseFloat(avgExpense.toFixed(2)),
      net: parseFloat(dailyNet.toFixed(2)),
    });
  }

  return forecast;
};

const computeRisk = async (userId) => {
  const [f7, f30, f90] = await Promise.all([
    buildForecast(userId, 7),
    buildForecast(userId, 30),
    buildForecast(userId, 90),
  ]);

  const minBalance30 = Math.min(...f30.map((d) => d.projectedBalance));
  const daysUntilZero = f90.findIndex((d) => d.projectedBalance <= 0);

  let riskLevel = 'low';
  if (minBalance30 < 0) riskLevel = 'critical';
  else if (minBalance30 < 5000) riskLevel = 'high';
  else if (minBalance30 < 15000) riskLevel = 'medium';

  const summarize = (f) => ({
    endBalance: f[f.length - 1]?.projectedBalance ?? 0,
    minBalance: parseFloat(Math.min(...f.map((d) => d.projectedBalance)).toFixed(2)),
    days: f.length,
    data: f,
  });

  return {
    riskLevel,
    daysUntilZero: daysUntilZero === -1 ? null : daysUntilZero,
    minBalance30,
    forecast7: summarize(f7),
    forecast30: summarize(f30),
    forecast90: summarize(f90),
  };
};

export default { buildForecast, computeRisk };
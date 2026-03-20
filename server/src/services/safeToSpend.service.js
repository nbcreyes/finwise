import Transaction from '../models/Transaction.js';
import Account from '../models/Account.js';
import exchangeRateService from './exchangeRate.service.js';

const getTotalBalance = async (userId) => {
  const accounts = await Account.find({ user: userId, isActive: true, includeInTotal: true });
  const rates = await exchangeRateService.getRates();

  return accounts.reduce((sum, acc) => {
    const rate = rates[acc.currency];
    const balanceInPHP = rate ? acc.balance / rate : acc.balance;
    return sum + balanceInPHP;
  }, 0);
};

const getUpcomingObligations = async (userId, days = 30) => {
  const since = new Date();
  since.setDate(since.getDate() - 30);

  const recurring = await Transaction.find({
    user: userId,
    type: 'expense',
    isRecurring: true,
    date: { $gte: since },
  });

  const freqDays = {
    daily: 1, weekly: 7, biweekly: 14,
    monthly: 30, quarterly: 90, yearly: 365,
  };

  let total = 0;
  for (const tx of recurring) {
    const daysPerOccurrence = freqDays[tx.recurringFrequency];
    if (!daysPerOccurrence) continue;
    const occurrences = Math.floor(days / daysPerOccurrence);
    total += (tx.amountInPHP || tx.amount) * occurrences;
  }

  return total;
};

const getAverageDailySpend = async (userId, lookbackDays = 30) => {
  const since = new Date();
  since.setDate(since.getDate() - lookbackDays);

  const expenses = await Transaction.find({
    user: userId,
    type: 'expense',
    date: { $gte: since },
  });

  const total = expenses.reduce((sum, tx) => sum + (tx.amountInPHP || tx.amount), 0);
  return total / lookbackDays;
};

const computeSafeToSpend = async (userId, preferences = {}) => {
  const bufferPercent = preferences.safeToSpendBuffer ?? 0.15;
  const lookAheadDays = preferences.forecastDays ?? 30;

  const [totalBalance, upcomingObligations, avgDailySpend] = await Promise.all([
    getTotalBalance(userId),
    getUpcomingObligations(userId, lookAheadDays),
    getAverageDailySpend(userId),
  ]);

  const bufferAmount = totalBalance * bufferPercent;
  const available = totalBalance - upcomingObligations - bufferAmount;
  const safeToSpend = Math.max(available / Math.max(lookAheadDays, 1), 0);

  return {
    safeToSpend: parseFloat(safeToSpend.toFixed(2)),
    totalBalance: parseFloat(totalBalance.toFixed(2)),
    upcomingObligations: parseFloat(upcomingObligations.toFixed(2)),
    bufferAmount: parseFloat(bufferAmount.toFixed(2)),
    avgDailySpend: parseFloat(avgDailySpend.toFixed(2)),
    availableAfterObligations: parseFloat(Math.max(available, 0).toFixed(2)),
    lookAheadDays,
    currency: 'PHP',
  };
};

export default { computeSafeToSpend, getTotalBalance, getAverageDailySpend };
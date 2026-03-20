import catchAsync from '../utils/catchAsync.js';
import safeToSpendService from '../services/safeToSpend.service.js';
import forecastService from '../services/forecast.service.js';
import insightService from '../services/insight.service.js';
import anomalyService from '../services/anomaly.service.js';
import exchangeRateService from '../services/exchangeRate.service.js';
import Account from '../models/Account.js';
import Transaction from '../models/Transaction.js';

export const getDashboard = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const prefs = req.user.preferences;

  // Get fresh rates first
  const rates = await exchangeRateService.getRates();

  // Get accounts and recalculate PHP balances with fresh rates
  const rawAccounts = await Account.find({ user: userId, isActive: true });
  const accounts = rawAccounts.map((acc) => {
    const obj = acc.toObject();
    const rate = rates[acc.currency];
    obj.balanceInPHP = rate ? acc.balance / rate : acc.balance;
    return obj;
  });

  // Update stored balanceInPHP in background (don't await)
  Promise.all(
    rawAccounts.map((acc) => {
      const rate = rates[acc.currency];
      const fresh = rate ? acc.balance / rate : acc.balance;
      if (Math.abs(fresh - acc.balanceInPHP) > 0.01) {
        return Account.findByIdAndUpdate(acc._id, { balanceInPHP: fresh });
      }
    })
  ).catch(() => {});

  const includedAccounts = accounts.filter((a) => a.includeInTotal);

  const [safeToSpend, risk, insights, anomalies, recentTransactions] = await Promise.all([
    safeToSpendService.computeSafeToSpend(userId, prefs),
    forecastService.computeRisk(userId),
    insightService.generateActionableInsights(userId),
    anomalyService.scanRecentAnomalies(userId, 7),
    Transaction.find({ user: userId })
      .sort({ date: -1 })
      .limit(5)
      .populate('account', 'name type color currency'),
  ]);

  const since = new Date();
  since.setDate(since.getDate() - 30);
  const upcomingBills = await Transaction.find({
    user: userId,
    type: 'expense',
    isRecurring: true,
    date: { $gte: since },
  }).sort({ amount: -1 }).limit(5);

  const totalBalance = includedAccounts.reduce((s, a) => s + (a.balanceInPHP || 0), 0);

  const alerts = [];
  if (totalBalance < req.user.thresholds.lowBalanceAlert) {
    alerts.push({
      type: 'low_balance',
      severity: 'high',
      message: `Your balance is below ₱${req.user.thresholds.lowBalanceAlert.toLocaleString()}.`,
    });
  }
  if (risk.riskLevel === 'critical') {
    alerts.push({
      type: 'forecast_critical',
      severity: 'critical',
      message: 'Your projected balance goes negative within 30 days.',
    });
  } else if (risk.riskLevel === 'high') {
    alerts.push({
      type: 'forecast_warning',
      severity: 'high',
      message: 'Your balance may drop dangerously low within 30 days.',
    });
  }
  if (anomalies.length > 0) {
    alerts.push({
      type: 'anomaly',
      severity: 'medium',
      message: `${anomalies.length} unusual transaction(s) detected this week.`,
      data: anomalies,
    });
  }

  res.status(200).json({
    status: 'success',
    data: {
      safeToSpend,
      forecast: risk,
      insights: insights.insights,
      trends: insights.trends,
      topCategories: insights.topCategories,
      anomalies,
      alerts,
      recentTransactions,
      upcomingBills,
      accounts,
      rates,
      baseCurrency: 'PHP',
    },
  });
});

export const getRates = catchAsync(async (req, res) => {
  const rates = await exchangeRateService.getRates();
  res.status(200).json({ status: 'success', data: { rates, base: 'PHP' } });
});
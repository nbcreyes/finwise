import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';

const getSpendingTrends = async (userId) => {
  const now = new Date();
  const d30 = new Date(); d30.setDate(now.getDate() - 30);
  const d60 = new Date(); d60.setDate(now.getDate() - 60);

  const [recent, previous] = await Promise.all([
    Transaction.find({ user: userId, type: 'expense', date: { $gte: d30 } }),
    Transaction.find({ user: userId, type: 'expense', date: { $gte: d60, $lt: d30 } }),
  ]);

  const sumByCategory = (txs) =>
    txs.reduce((acc, tx) => { acc[tx.category] = (acc[tx.category] || 0) + tx.amount; return acc; }, {});

  const recentMap = sumByCategory(recent);
  const previousMap = sumByCategory(previous);
  const cats = new Set([...Object.keys(recentMap), ...Object.keys(previousMap)]);

  const trends = [];
  for (const cat of cats) {
    const curr = recentMap[cat] || 0;
    const prev = previousMap[cat] || 0;
    const change = prev === 0 ? null : ((curr - prev) / prev) * 100;
    trends.push({
      category: cat,
      currentPeriod: parseFloat(curr.toFixed(2)),
      previousPeriod: parseFloat(prev.toFixed(2)),
      changePercent: change !== null ? parseFloat(change.toFixed(1)) : null,
      direction: change === null ? 'new' : change > 10 ? 'up' : change < -10 ? 'down' : 'stable',
    });
  }

  return trends.sort((a, b) => b.currentPeriod - a.currentPeriod);
};

const getBudgetInsights = async (userId) => {
  const budgets = await Budget.find({ user: userId });
  const insights = [];

  for (const b of budgets) {
    const pct = b.limit > 0 ? (b.spent / b.limit) * 100 : 0;
    if (pct >= 90) {
      insights.push({
        type: 'budget_critical',
        category: b.category,
        message: `You have used ${pct.toFixed(0)}% of your ${b.category} budget.`,
        severity: 'high',
      });
    } else if (pct >= 75) {
      insights.push({
        type: 'budget_warning',
        category: b.category,
        message: `You are approaching your ${b.category} budget limit (${pct.toFixed(0)}% used).`,
        severity: 'medium',
      });
    }
  }

  return insights;
};

const getTopSpendingCategories = async (userId, days = 30, limit = 5) => {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const result = await Transaction.aggregate([
    { $match: { user: userId, type: 'expense', date: { $gte: since } } },
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
    { $limit: limit },
    { $project: { category: '$_id', total: 1, count: 1, _id: 0 } },
  ]);

  return result;
};

const generateActionableInsights = async (userId) => {
  const [trends, budgetInsights, topCategories] = await Promise.all([
    getSpendingTrends(userId),
    getBudgetInsights(userId),
    getTopSpendingCategories(userId),
  ]);

  const insights = [...budgetInsights];

  const risingCategories = trends.filter((t) => t.direction === 'up' && t.changePercent > 20);
  for (const cat of risingCategories) {
    insights.push({
      type: 'spending_increase',
      category: cat.category,
      message: `Your ${cat.category} spending increased by ${cat.changePercent}% this month.`,
      severity: cat.changePercent > 50 ? 'high' : 'medium',
    });
  }

  if (topCategories.length > 0) {
    const top = topCategories[0];
    insights.push({
      type: 'top_category',
      category: top.category,
      message: `${top.category} is your biggest expense this month at $${top.total.toFixed(2)}.`,
      severity: 'info',
    });
  }

  return { insights, trends, topCategories };
};

export default { generateActionableInsights, getSpendingTrends, getTopSpendingCategories };
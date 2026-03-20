import Transaction from '../models/Transaction.js';

const ZSCORE_THRESHOLD = 2.0;
const MIN_SAMPLES = 3;

const getCategoryStats = async (userId) => {
  const since = new Date();
  since.setDate(since.getDate() - 90);

  const transactions = await Transaction.find({ user: userId, type: 'expense', date: { $gte: since } });

  const groups = {};
  for (const tx of transactions) {
    if (!groups[tx.category]) groups[tx.category] = [];
    groups[tx.category].push(tx.amount);
  }

  const stats = {};
  for (const [cat, amounts] of Object.entries(groups)) {
    if (amounts.length < MIN_SAMPLES) continue;
    const mean = amounts.reduce((s, a) => s + a, 0) / amounts.length;
    const variance = amounts.reduce((s, a) => s + (a - mean) ** 2, 0) / amounts.length;
    stats[cat] = { mean, stdDev: Math.sqrt(variance), count: amounts.length };
  }

  return stats;
};

const checkTransactionAnomaly = async (userId, transaction) => {
  if (transaction.type !== 'expense') return { isAnomaly: false };
  const stats = await getCategoryStats(userId);
  const s = stats[transaction.category];
  if (!s || s.stdDev === 0) return { isAnomaly: false };

  const zScore = (transaction.amount - s.mean) / s.stdDev;
  if (zScore > ZSCORE_THRESHOLD) {
    return {
      isAnomaly: true,
      reason: `This ${transaction.category} expense is ${zScore.toFixed(1)}x above your usual pattern.`,
      zScore: parseFloat(zScore.toFixed(2)),
      typicalAmount: parseFloat(s.mean.toFixed(2)),
    };
  }
  return { isAnomaly: false };
};

const scanRecentAnomalies = async (userId, days = 30) => {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const transactions = await Transaction.find({ user: userId, type: 'expense', date: { $gte: since } });
  const stats = await getCategoryStats(userId);
  const flagged = [];

  for (const tx of transactions) {
    const s = stats[tx.category];
    if (!s || s.stdDev === 0) continue;
    const zScore = (tx.amount - s.mean) / s.stdDev;
    if (zScore > ZSCORE_THRESHOLD) {
      flagged.push({
        transactionId: tx._id,
        category: tx.category,
        amount: tx.amount,
        date: tx.date,
        description: tx.description,
        typicalAmount: parseFloat(s.mean.toFixed(2)),
        zScore: parseFloat(zScore.toFixed(2)),
        reason: `${zScore.toFixed(1)}x above your usual ${tx.category} spending.`,
      });
    }
  }

  return flagged;
};

export default { checkTransactionAnomaly, scanRecentAnomalies };
import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';

const syncBudgetForCategory = async (userId, category) => {
  const budgets = await Budget.find({ user: userId, category });

  for (const budget of budgets) {
    const now = new Date();
    let periodStart;

    if (budget.period === 'monthly') {
      periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
    } else {
      periodStart = new Date(now);
      periodStart.setDate(now.getDate() - now.getDay());
      periodStart.setHours(0, 0, 0, 0);
    }

    const result = await Transaction.aggregate([
      {
        $match: {
          user: userId,
          type: 'expense',
          category,
          date: { $gte: periodStart },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amountInPHP' },
        },
      },
    ]);

    const spent = result[0]?.total || 0;
    await Budget.findByIdAndUpdate(budget._id, { spent });
  }
};

export default { syncBudgetForCategory };
import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';

const syncBudgetSpent = async (userId, category, period) => {
  const now = new Date();
  let periodStart;
  if (period === 'monthly') {
    periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
  } else {
    const day = now.getDay();
    periodStart = new Date(now);
    periodStart.setDate(now.getDate() - day);
    periodStart.setHours(0, 0, 0, 0);
  }

  const result = await Transaction.aggregate([
    { $match: { user: userId, type: 'expense', category, date: { $gte: periodStart } } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);

  return result[0]?.total || 0;
};

export const getBudgets = catchAsync(async (req, res) => {
  const budgets = await Budget.find({ user: req.user._id }).sort({ category: 1 });

  const enriched = await Promise.all(
    budgets.map(async (b) => {
      const spent = await syncBudgetSpent(req.user._id, b.category, b.period);
      await Budget.findByIdAndUpdate(b._id, { spent });
      return { ...b.toObject(), spent, percentUsed: b.limit > 0 ? parseFloat(((spent / b.limit) * 100).toFixed(1)) : 0 };
    })
  );

  res.status(200).json({ status: 'success', data: { budgets: enriched } });
});

export const createBudget = catchAsync(async (req, res) => {
  const budget = await Budget.create({ ...req.body, user: req.user._id });
  res.status(201).json({ status: 'success', data: { budget } });
});

export const updateBudget = catchAsync(async (req, res, next) => {
  const budget = await Budget.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!budget) return next(new AppError('Budget not found.', 404));
  res.status(200).json({ status: 'success', data: { budget } });
});

export const deleteBudget = catchAsync(async (req, res, next) => {
  const budget = await Budget.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!budget) return next(new AppError('Budget not found.', 404));
  res.status(204).json({ status: 'success', data: null });
});
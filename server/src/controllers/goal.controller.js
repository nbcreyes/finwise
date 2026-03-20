import Goal from '../models/Goal.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';

const predictCompletionDate = (goal) => {
  if (goal.monthlyContribution <= 0) return null;
  const remaining = goal.targetAmount - goal.currentAmount;
  if (remaining <= 0) return new Date();
  const monthsNeeded = Math.ceil(remaining / goal.monthlyContribution);
  const date = new Date();
  date.setMonth(date.getMonth() + monthsNeeded);
  return date;
};

export const getGoals = catchAsync(async (req, res) => {
  const goals = await Goal.find({ user: req.user._id }).sort({ priority: -1, createdAt: -1 });
  const enriched = goals.map((g) => ({
    ...g.toJSON(),
    predictedCompletion: predictCompletionDate(g),
  }));
  res.status(200).json({ status: 'success', data: { goals: enriched } });
});

export const createGoal = catchAsync(async (req, res) => {
  const goal = await Goal.create({ ...req.body, user: req.user._id });
  res.status(201).json({ status: 'success', data: { goal } });
});

export const updateGoal = catchAsync(async (req, res, next) => {
  const goal = await Goal.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!goal) return next(new AppError('Goal not found.', 404));
  if (goal.currentAmount >= goal.targetAmount && !goal.isCompleted) {
    await Goal.findByIdAndUpdate(goal._id, { isCompleted: true, completedAt: new Date() });
  }
  res.status(200).json({ status: 'success', data: { goal } });
});

export const contributeToGoal = catchAsync(async (req, res, next) => {
  const { amount } = req.body;
  if (!amount || amount <= 0) return next(new AppError('Valid contribution amount is required.', 400));

  const goal = await Goal.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $inc: { currentAmount: amount } },
    { new: true }
  );
  if (!goal) return next(new AppError('Goal not found.', 404));

  if (goal.currentAmount >= goal.targetAmount && !goal.isCompleted) {
    await Goal.findByIdAndUpdate(goal._id, { isCompleted: true, completedAt: new Date() });
  }

  res.status(200).json({ status: 'success', data: { goal } });
});

export const deleteGoal = catchAsync(async (req, res, next) => {
  const goal = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!goal) return next(new AppError('Goal not found.', 404));
  res.status(204).json({ status: 'success', data: null });
});
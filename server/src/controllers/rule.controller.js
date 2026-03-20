import Rule from '../models/Rule.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';

export const getRules = catchAsync(async (req, res) => {
  const rules = await Rule.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ status: 'success', data: { rules } });
});

export const createRule = catchAsync(async (req, res) => {
  const rule = await Rule.create({ ...req.body, user: req.user._id });
  res.status(201).json({ status: 'success', data: { rule } });
});

export const updateRule = catchAsync(async (req, res, next) => {
  const rule = await Rule.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!rule) return next(new AppError('Rule not found.', 404));
  res.status(200).json({ status: 'success', data: { rule } });
});

export const deleteRule = catchAsync(async (req, res, next) => {
  const rule = await Rule.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!rule) return next(new AppError('Rule not found.', 404));
  res.status(204).json({ status: 'success', data: null });
});

export const toggleRule = catchAsync(async (req, res, next) => {
  const rule = await Rule.findOne({ _id: req.params.id, user: req.user._id });
  if (!rule) return next(new AppError('Rule not found.', 404));
  rule.isActive = !rule.isActive;
  await rule.save();
  res.status(200).json({ status: 'success', data: { rule } });
});
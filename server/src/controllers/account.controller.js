import Account from "../models/Account.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/AppError.js";
import exchangeRateService from "../services/exchangeRate.service.js";
import Transaction from '../models/Transaction.js';

export const getAccounts = catchAsync(async (req, res) => {
  const accounts = await Account.find({
    user: req.user._id,
    isActive: true,
  }).sort({ createdAt: -1 });

  // Always return with fresh PHP conversion
  const rates = await exchangeRateService.getRates();
  const enriched = accounts.map((acc) => {
    const obj = acc.toObject();
    const rate = rates[acc.currency];
    obj.balanceInPHP = rate ? acc.balance / rate : acc.balance;
    return obj;
  });

  res.status(200).json({
    status: "success",
    results: enriched.length,
    data: { accounts: enriched },
    rates,
  });
});

export const createAccount = catchAsync(async (req, res) => {
  const { balance, currency = "PHP" } = req.body;
  const balanceInPHP = await exchangeRateService.toBaseCurrency(
    Number(balance),
    currency,
  );

  const account = await Account.create({
    ...req.body,
    user: req.user._id,
    balance: Number(balance),
    balanceInPHP,
  });

  res.status(201).json({ status: "success", data: { account } });
});

export const updateAccount = catchAsync(async (req, res, next) => {
  const updates = { ...req.body };

  if (updates.balance !== undefined || updates.currency !== undefined) {
    const existing = await Account.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!existing) return next(new AppError("Account not found.", 404));

    const balance =
      updates.balance !== undefined
        ? Number(updates.balance)
        : existing.balance;
    const currency = updates.currency || existing.currency;
    updates.balance = balance;
    updates.balanceInPHP = await exchangeRateService.toBaseCurrency(
      balance,
      currency,
    );
  }

  const account = await Account.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    updates,
    { new: true, runValidators: true },
  );

  if (!account) return next(new AppError("Account not found.", 404));

  // Return with fresh PHP value
  const rates = await exchangeRateService.getRates();
  const obj = account.toObject();
  const rate = rates[account.currency];
  obj.balanceInPHP = rate ? account.balance / rate : account.balance;

  res.status(200).json({ status: "success", data: { account: obj } });
});

export const deleteAccount = catchAsync(async (req, res, next) => {
  const account = await Account.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!account) return next(new AppError("Account not found.", 404));

  // Check for transactions
  const txCount = await Transaction.countDocuments({ account: account._id });

  if (txCount > 0) {
    // Soft delete — mark inactive but keep transactions intact
    await Account.findByIdAndUpdate(account._id, { isActive: false });
    return res.status(200).json({
      status: "success",
      message: `Account deactivated. ${txCount} transactions are preserved.`,
      data: null,
    });
  }

  // Hard delete if no transactions
  await Account.findByIdAndDelete(account._id);
  res.status(204).json({ status: "success", data: null });
});

export const updateBalance = catchAsync(async (req, res, next) => {
  const { balance, currency } = req.body;
  if (balance === undefined)
    return next(new AppError("Balance is required.", 400));

  const existing = await Account.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!existing) return next(new AppError("Account not found.", 404));

  const curr = currency || existing.currency || "PHP";
  const balanceInPHP = await exchangeRateService.toBaseCurrency(
    Number(balance),
    curr,
  );

  const account = await Account.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { balance: Number(balance), balanceInPHP },
    { new: true },
  );

  res.status(200).json({ status: "success", data: { account } });
});

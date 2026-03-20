import Transaction from "../models/Transaction.js";
import Account from "../models/Account.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/AppError.js";
import anomalyService from "../services/anomaly.service.js";
import ruleService from "../services/rule.service.js";
import exchangeRateService from "../services/exchangeRate.service.js";
import budgetService from "../services/budget.service.js";
import goalService from "../services/goal.service.js";

export const getTransactions = catchAsync(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    type,
    category,
    startDate,
    endDate,
    search,
    account,
    minAmount,
    maxAmount,
  } = req.query;

  const filter = { user: req.user._id };
  if (type) filter.type = type;
  if (category) filter.category = category;
  if (account) filter.account = account;

  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate);
  }

  if (minAmount || maxAmount) {
    filter.amountInPHP = {};
    if (minAmount) filter.amountInPHP.$gte = Number(minAmount);
    if (maxAmount) filter.amountInPHP.$lte = Number(maxAmount);
  }

  if (search) {
    filter.$or = [
      { description: { $regex: search, $options: "i" } },
      { merchant: { $regex: search, $options: "i" } },
      { category: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate("account", "name type color currency")
      .populate("linkedGoal", "name color"),
    Transaction.countDocuments(filter),
  ]);

  res.status(200).json({
    status: "success",
    results: transactions.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    data: { transactions },
  });
});

export const createTransaction = catchAsync(async (req, res, next) => {
  const account = await Account.findOne({
    _id: req.body.account,
    user: req.user._id,
  });
  if (!account) return next(new AppError("Account not found.", 404));

  const txCurrency = req.body.currency || account.currency || "PHP";
  const txAmount = Number(req.body.amount);
  const amountInPHP = await exchangeRateService.toBaseCurrency(
    txAmount,
    txCurrency,
  );

  const anomalyResult = await anomalyService.checkTransactionAnomaly(
    req.user._id,
    {
      ...req.body,
      amount: amountInPHP,
    },
  );

  const transaction = await Transaction.create({
    ...req.body,
    user: req.user._id,
    currency: txCurrency,
    amount: txAmount,
    amountInPHP,
    isAnomaly: anomalyResult.isAnomaly,
    linkedGoal: req.body.linkedGoal || null,
  });

  const amountInAccountCurrency = await exchangeRateService
    .toBaseCurrency(txAmount, txCurrency)
    .then((php) => exchangeRateService.fromBaseCurrency(php, account.currency));

  const nativeSign = req.body.type === "income" ? 1 : -1;
  const phpSign = req.body.type === "income" ? 1 : -1;

  await Account.findByIdAndUpdate(account._id, {
    $inc: {
      balance: nativeSign * amountInAccountCurrency,
      balanceInPHP: phpSign * amountInPHP,
    },
  });

  if (req.body.type === "expense" && req.body.category) {
    budgetService
      .syncBudgetForCategory(req.user._id, req.body.category)
      .catch(() => {});
  }

  // Sync goal progress if linked
  if (req.body.linkedGoal) {
    goalService.syncGoalProgress(req.body.linkedGoal).catch(() => {});
  }

  await ruleService.evaluateRules(req.user._id, {
    transactionAmount: amountInPHP,
    category: req.body.category,
  });

  res.status(201).json({
    status: "success",
    data: { transaction },
    anomaly: anomalyResult.isAnomaly ? anomalyResult : null,
  });
});

export const updateTransaction = catchAsync(async (req, res, next) => {
  const existing = await Transaction.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!existing) return next(new AppError("Transaction not found.", 404));

  const updates = { ...req.body };

  if (updates.amount !== undefined) {
    const currency = updates.currency || existing.currency || "PHP";
    updates.amountInPHP = await exchangeRateService.toBaseCurrency(
      Number(updates.amount),
      currency,
    );
  }

  const transaction = await Transaction.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    updates,
    { new: true, runValidators: true },
  ).populate("linkedGoal", "name color");

  if (transaction.type === "expense") {
    const categoriesToSync = new Set([existing.category]);
    if (req.body.category) categoriesToSync.add(req.body.category);
    for (const cat of categoriesToSync) {
      budgetService.syncBudgetForCategory(req.user._id, cat).catch(() => {});
    }
  }

  // Sync old and new linked goals
  const goalsToSync = new Set();
  if (existing.linkedGoal) goalsToSync.add(existing.linkedGoal.toString());
  if (req.body.linkedGoal) goalsToSync.add(req.body.linkedGoal);
  for (const goalId of goalsToSync) {
    goalService.syncGoalProgress(goalId).catch(() => {});
  }

  res.status(200).json({ status: "success", data: { transaction } });
});

export const deleteTransaction = catchAsync(async (req, res, next) => {
  const transaction = await Transaction.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!transaction) return next(new AppError("Transaction not found.", 404));

  const account = await Account.findById(transaction.account);
  if (account) {
    const amountInAccountCurrency = await exchangeRateService.fromBaseCurrency(
      transaction.amountInPHP || transaction.amount,
      account.currency,
    );

    const nativeSign = transaction.type === "income" ? -1 : 1;
    const phpSign = transaction.type === "income" ? -1 : 1;

    await Account.findByIdAndUpdate(transaction.account, {
      $inc: {
        balance: nativeSign * amountInAccountCurrency,
        balanceInPHP: phpSign * (transaction.amountInPHP || transaction.amount),
      },
    });
  }

  if (transaction.type === "expense" && transaction.category) {
    budgetService
      .syncBudgetForCategory(req.user._id, transaction.category)
      .catch(() => {});
  }

  if (transaction.linkedGoal) {
    goalService.syncGoalProgress(transaction.linkedGoal).catch(() => {});
  }

  res.status(204).json({ status: "success", data: null });
});

export const getCategories = catchAsync(async (req, res) => {
  const categories = await Transaction.distinct("category", {
    user: req.user._id,
  });
  res.status(200).json({ status: "success", data: { categories } });
});

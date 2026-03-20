import Transaction from '../models/Transaction.js';
import Account from '../models/Account.js';
import User from '../models/User.js';
import exchangeRateService from './exchangeRate.service.js';
import budgetService from './budget.service.js';
import { createNotification } from '../controllers/notification.controller.js';

const FREQ_MS = {
  daily: 86400000,
  weekly: 604800000,
  biweekly: 1209600000,
  monthly: null, // handled separately
  quarterly: null,
  yearly: null,
};

const addMonths = (date, months) => {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
};

const getNextDue = (lastDate, frequency) => {
  const last = new Date(lastDate);
  switch (frequency) {
    case 'daily': return new Date(last.getTime() + 86400000);
    case 'weekly': return new Date(last.getTime() + 604800000);
    case 'biweekly': return new Date(last.getTime() + 1209600000);
    case 'monthly': return addMonths(last, 1);
    case 'quarterly': return addMonths(last, 3);
    case 'yearly': return addMonths(last, 12);
    default: return null;
  }
};

const processRecurringTransactions = async () => {
  console.log('[Recurring] Running recurring transaction check...');
  const now = new Date();

  // Get all recurring transactions from the past
  const recurringTemplates = await Transaction.find({
    isRecurring: true,
    recurringFrequency: { $ne: null },
  }).populate('account');

  // Group by user+category+amount+frequency to find templates
  const processed = new Set();
  let created = 0;

  for (const tx of recurringTemplates) {
    const key = `${tx.user}-${tx.account?._id}-${tx.amount}-${tx.category}-${tx.recurringFrequency}`;
    if (processed.has(key)) continue;
    processed.add(key);

    const nextDue = getNextDue(tx.date, tx.recurringFrequency);
    if (!nextDue || nextDue > now) continue;

    // Check if this transaction was already created for this period
    const existing = await Transaction.findOne({
      user: tx.user,
      category: tx.category,
      amount: tx.amount,
      recurringFrequency: tx.recurringFrequency,
      date: { $gte: nextDue, $lte: now },
    });

    if (existing) continue;

    const currency = tx.currency || tx.account?.currency || 'PHP';
    const amountInPHP = await exchangeRateService.toBaseCurrency(tx.amount, currency);

    // Create the new recurring transaction
    await Transaction.create({
      user: tx.user,
      account: tx.account?._id,
      type: tx.type,
      amount: tx.amount,
      amountInPHP,
      currency,
      category: tx.category,
      description: tx.description,
      merchant: tx.merchant,
      tags: tx.tags,
      isRecurring: true,
      recurringFrequency: tx.recurringFrequency,
      date: nextDue,
      notes: `Auto-created recurring transaction`,
    });

    // Update account balance
    if (tx.account) {
      const amountInAccountCurrency = await exchangeRateService
        .fromBaseCurrency(amountInPHP, tx.account.currency || 'PHP');
      const sign = tx.type === 'income' ? 1 : -1;

      await Account.findByIdAndUpdate(tx.account._id, {
        $inc: {
          balance: sign * amountInAccountCurrency,
          balanceInPHP: sign * amountInPHP,
        },
      });
    }

    // Sync budget
    if (tx.type === 'expense') {
      budgetService.syncBudgetForCategory(tx.user, tx.category).catch(() => {});
    }

    // Notify user
    createNotification(tx.user, {
      type: 'rule_triggered',
      title: 'Recurring transaction added',
      message: `${tx.category} — ${tx.type === 'expense' ? '-' : '+'}₱${amountInPHP.toFixed(2)} was automatically recorded.`,
      severity: 'info',
    }).catch(() => {});

    created++;
  }

  console.log(`[Recurring] Done. Created ${created} new transactions.`);
};

export default { processRecurringTransactions };
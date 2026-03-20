import Rule from '../models/Rule.js';
import Goal from '../models/Goal.js';
import safeToSpendService from './safeToSpend.service.js';
import { createNotification } from '../controllers/notification.controller.js';

const evaluateRules = async (userId, context = {}) => {
  const rules = await Rule.find({ user: userId, isActive: true });
  const triggered = [];

  const totalBalance = context.totalBalance ?? (await safeToSpendService.getTotalBalance(userId));
  const avgDailySpend = context.avgDailySpend ?? (await safeToSpendService.getAverageDailySpend(userId));

  for (const rule of rules) {
    let shouldTrigger = false;

    switch (rule.triggerType) {
      case 'balance_below':
        shouldTrigger = totalBalance < rule.triggerValue;
        break;
      case 'balance_above':
        shouldTrigger = totalBalance > rule.triggerValue;
        break;
      case 'daily_spend_above':
        shouldTrigger = avgDailySpend > rule.triggerValue;
        break;
      case 'transaction_amount_above':
        shouldTrigger = context.transactionAmount
          ? context.transactionAmount > rule.triggerValue
          : false;
        break;
      case 'category_spend_above':
        shouldTrigger =
          context.categoryAmount && context.category === rule.triggerCategory
            ? context.categoryAmount > rule.triggerValue
            : false;
        break;
    }

    if (!shouldTrigger) continue;

    triggered.push({ rule, action: rule.actionType });

    if (rule.actionType === 'allocate_to_goal' && rule.actionGoalId && rule.actionValue) {
      await Goal.findByIdAndUpdate(rule.actionGoalId, {
        $inc: { currentAmount: rule.actionValue },
      });
    }

    if (rule.actionType === 'notify') {
      createNotification(userId, {
        type: 'rule_triggered',
        title: `Rule triggered: ${rule.name}`,
        message: `Your rule "${rule.name}" was triggered.`,
        severity: 'medium',
        data: { ruleId: rule._id },
      }).catch(() => {});
    }

    await Rule.findByIdAndUpdate(rule._id, {
      lastTriggeredAt: new Date(),
      $inc: { triggerCount: 1 },
    });
  }

  return triggered;
};

export default { evaluateRules };
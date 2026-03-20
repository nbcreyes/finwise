import mongoose from 'mongoose';
import Goal from '../models/Goal.js';
import Transaction from '../models/Transaction.js';
import { createNotification } from '../controllers/notification.controller.js';

const syncGoalProgress = async (goalId) => {
  const objectId = new mongoose.Types.ObjectId(goalId);

  const result = await Transaction.aggregate([
    {
      $match: {
        linkedGoal: objectId,
        type: 'income',
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$amountInPHP' },
      },
    },
  ]);

  const total = result[0]?.total || 0;
  const goal = await Goal.findById(goalId);
  if (!goal) return;

  const wasComplete = goal.isCompleted;
  const isNowComplete = total >= goal.targetAmount;

  await Goal.findByIdAndUpdate(goalId, {
    currentAmount: total,
    isCompleted: isNowComplete,
    completedAt: isNowComplete && !wasComplete ? new Date() : goal.completedAt,
  });

  if (isNowComplete && !wasComplete) {
    createNotification(goal.user, {
      type: 'goal_completed',
      title: 'Goal completed!',
      message: `Congratulations! You reached your goal: ${goal.name}`,
      severity: 'info',
      data: { goalId: goal._id },
    }).catch(() => {});
  }

  return total;
};

export default { syncGoalProgress };
import mongoose from 'mongoose';

const ruleSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    isActive: { type: Boolean, default: true },
    triggerType: {
      type: String,
      required: true,
      enum: ['balance_below', 'balance_above', 'daily_spend_above', 'category_spend_above', 'transaction_amount_above'],
    },
    triggerValue: { type: Number, required: true },
    triggerCategory: { type: String, default: null },
    actionType: { type: String, required: true, enum: ['notify', 'allocate_to_goal'] },
    actionValue: { type: Number, default: null },
    actionGoalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Goal', default: null },
    frequency: { type: String, enum: ['realtime', 'daily', 'weekly'], default: 'realtime' },
    lastTriggeredAt: { type: Date, default: null },
    triggerCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Rule', ruleSchema);
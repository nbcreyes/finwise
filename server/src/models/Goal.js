import mongoose from 'mongoose';

const goalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    type: {
      type: String,
      enum: ['emergency_fund', 'savings', 'purchase', 'debt_payoff', 'custom'],
      default: 'custom',
    },
    targetAmount: { type: Number, required: true, min: 1 },
    currentAmount: { type: Number, default: 0, min: 0 },
    deadline: { type: Date, default: null },
    monthlyContribution: { type: Number, default: 0, min: 0 },
    autoAllocate: { type: Boolean, default: false },
    autoAllocatePercent: { type: Number, default: 0, min: 0, max: 100 },
    priority: { type: Number, default: 1, min: 1, max: 5 },
    isCompleted: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
    color: { type: String, default: '#10B981' },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true }
);

goalSchema.virtual('progressPercent').get(function () {
  if (this.targetAmount === 0) return 0;
  return Math.min((this.currentAmount / this.targetAmount) * 100, 100);
});

goalSchema.virtual('remaining').get(function () {
  return Math.max(this.targetAmount - this.currentAmount, 0);
});

goalSchema.set('toJSON', { virtuals: true });
goalSchema.set('toObject', { virtuals: true });

export default mongoose.model('Goal', goalSchema);
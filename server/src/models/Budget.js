import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: String, required: true, trim: true },
    limit: { type: Number, required: true, min: 0 },
    period: { type: String, enum: ['weekly', 'monthly'], default: 'monthly' },
    spent: { type: Number, default: 0, min: 0 },
    isSoftLimit: { type: Boolean, default: true },
    autoAdjust: { type: Boolean, default: false },
    rollover: { type: Boolean, default: false },
    alertAt: { type: Number, default: 0.8, min: 0, max: 1 },
    periodStart: {
      type: Date,
      default: () => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), 1);
      },
    },
  },
  { timestamps: true }
);

budgetSchema.index({ user: 1, category: 1, period: 1 }, { unique: true });

export default mongoose.model('Budget', budgetSchema);
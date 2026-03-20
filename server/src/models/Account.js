import mongoose from 'mongoose';

const accountSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    type: {
      type: String,
      required: true,
      enum: ['checking', 'savings', 'cash', 'credit', 'e-wallet', 'investment'],
    },
    balance: { type: Number, required: true, default: 0 },
    currency: { type: String, default: 'PHP', uppercase: true },
    // Balance stored in PHP for calculations
    balanceInPHP: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    includeInTotal: { type: Boolean, default: true },
    color: { type: String, default: '#4F6EF7' },
    institution: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Account', accountSchema);
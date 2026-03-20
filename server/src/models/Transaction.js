import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    account: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },
    type: {
      type: String,
      required: true,
      enum: ["income", "expense", "transfer"],
    },
    amount: { type: Number, required: true, min: 0.01 },
    // Amount always stored in PHP
    amountInPHP: { type: Number, required: true, default: 0 },
    currency: { type: String, default: "PHP", uppercase: true },
    category: { type: String, required: true, trim: true },
    subcategory: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, maxlength: 200, default: "" },
    merchant: { type: String, trim: true, default: "" },
    tags: { type: [String], default: [] },
    date: { type: Date, required: true, default: Date.now },
    isRecurring: { type: Boolean, default: false },
    recurringFrequency: {
      type: String,
      enum: [
        "daily",
        "weekly",
        "biweekly",
        "monthly",
        "quarterly",
        "yearly",
        null,
      ],
      default: null,
    },
    isAnomaly: { type: Boolean, default: false },
    notes: { type: String, trim: true, maxlength: 500, default: "" },
    linkedGoal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Goal",
      default: null,
    },
  },
  { timestamps: true },
);

transactionSchema.index({ user: 1, date: -1 });
transactionSchema.index({ user: 1, category: 1 });

export default mongoose.model("Transaction", transactionSchema);

export const TRANSACTION_CATEGORIES = {
  expense: [
    'Food & Dining',
    'Groceries',
    'Transport',
    'Entertainment',
    'Utilities',
    'Health & Medical',
    'Shopping',
    'Rent & Housing',
    'Education',
    'Travel',
    'Subscriptions',
    'Personal Care',
    'Other',
  ],
  income: [
    'Salary',
    'Freelance',
    'Business',
    'Investment',
    'Gift',
    'Refund',
    'Other Income',
  ],
};

export const ACCOUNT_TYPES = [
  { value: 'checking', label: 'Checking' },
  { value: 'savings', label: 'Savings' },
  { value: 'cash', label: 'Cash' },
  { value: 'credit', label: 'Credit Card' },
  { value: 'e-wallet', label: 'E-Wallet' },
  { value: 'investment', label: 'Investment' },
];

export const RECURRING_FREQUENCIES = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'biweekly', label: 'Bi-weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'yearly', label: 'Yearly' },
];

export const GOAL_TYPES = [
  { value: 'emergency_fund', label: 'Emergency Fund' },
  { value: 'savings', label: 'Savings' },
  { value: 'purchase', label: 'Large Purchase' },
  { value: 'debt_payoff', label: 'Debt Payoff' },
  { value: 'custom', label: 'Custom' },
];

export const RISK_COLORS = {
  low: 'var(--green)',
  medium: 'var(--yellow)',
  high: 'var(--red)',
  critical: 'var(--red)',
};

export const SEVERITY_COLORS = {
  info: 'var(--accent)',
  medium: 'var(--yellow)',
  high: 'var(--red)',
  critical: 'var(--red)',
};
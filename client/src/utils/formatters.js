export const formatPHP = (amount) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount ?? 0);
};

export const formatCurrency = (amount, currency = 'PHP') => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount ?? 0);
};

export const formatCompact = (amount) => {
  if (Math.abs(amount) >= 1000000) {
    return `₱${(amount / 1000000).toFixed(1)}M`;
  }
  if (Math.abs(amount) >= 1000) {
    return `₱${(amount / 1000).toFixed(1)}K`;
  }
  return formatPHP(amount);
};

export const formatDate = (date) => {
  return new Intl.DateTimeFormat('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date));
};

export const formatDateShort = (date) => {
  return new Intl.DateTimeFormat('en-PH', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(date));
};

export const formatRelativeDate = (date) => {
  const now = new Date();
  const d = new Date(date);
  const diffMs = now - d;
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return formatDate(date);
};

export const formatPercent = (value) => {
  return `${Math.min(Math.round(value), 100)}%`;
};

export const convertToPHP = (amount, currency, rates) => {
  if (!currency || currency === 'PHP' || !rates) return amount;
  const rate = rates[currency];
  if (!rate) return amount;
  return amount / rate;
};

export const getCategoryColor = (category) => {
  const colors = {
    'food & dining': '#f59e0b',
    groceries: '#10b981',
    transport: '#3b82f6',
    entertainment: '#a855f7',
    utilities: '#06b6d4',
    'health & medical': '#ef4444',
    shopping: '#ec4899',
    'rent & housing': '#f97316',
    salary: '#22c55e',
    freelance: '#84cc16',
    investment: '#4f6ef7',
    other: '#6b7280',
  };
  return colors[category?.toLowerCase()] || '#6b7280';
};
import styles from './EmptyState.module.css';

const ICONS = {
  transactions: (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
      <rect x="8" y="12" width="32" height="24" rx="4" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3"/>
      <path d="M16 20h16M16 24h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path d="M32 30l4-4-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  budgets: (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="14" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3"/>
      <path d="M24 14v10l6 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  goals: (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="14" stroke="currentColor" strokeWidth="2"/>
      <circle cx="24" cy="24" r="8" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3"/>
      <circle cx="24" cy="24" r="3" fill="currentColor"/>
    </svg>
  ),
  rules: (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
      <path d="M14 24l6 6 14-14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 3"/>
      <rect x="8" y="10" width="32" height="28" rx="4" stroke="currentColor" strokeWidth="2"/>
    </svg>
  ),
  insights: (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
      <path d="M10 34l8-10 8 4 12-16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 3"/>
    </svg>
  ),
  accounts: (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
      <rect x="8" y="14" width="32" height="22" rx="4" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3"/>
      <path d="M8 20h32" stroke="currentColor" strokeWidth="2"/>
      <rect x="14" y="26" width="8" height="4" rx="2" fill="currentColor" opacity="0.4"/>
    </svg>
  ),
  search: (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
      <circle cx="22" cy="22" r="12" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3"/>
      <path d="M30 30l8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
};

const EmptyState = ({
  type = 'transactions',
  title,
  description,
  action,
  actionLabel,
}) => (
  <div className={styles.wrapper}>
    <div className={styles.icon}>{ICONS[type] || ICONS.transactions}</div>
    <h3 className={styles.title}>{title}</h3>
    {description && <p className={styles.desc}>{description}</p>}
    {action && actionLabel && (
      <button className={styles.action} onClick={action}>
        {actionLabel}
      </button>
    )}
  </div>
);

export default EmptyState;
import { ShieldCheck, TrendingDown, TrendingUp } from 'lucide-react';
import { formatPHP, formatCompact } from '../../utils/formatters';
import styles from './SafeToSpendCard.module.css';

const SafeToSpendCard = ({ data }) => {
  if (!data) return null;
  const { safeToSpend, avgDailySpend, totalBalance } = data;
  const isHealthy = safeToSpend >= avgDailySpend;

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.iconWrap}>
          <ShieldCheck size={16} />
        </div>
        <span className={styles.label}>Safe to Spend Today</span>
      </div>

      <div className={styles.content}>
        <div className={styles.amount}>{formatPHP(safeToSpend)}</div>

        <div className={styles.meta}>
          <div className={styles.metaItem}>
            {isHealthy
              ? <TrendingUp size={13} className={styles.up} />
              : <TrendingDown size={13} className={styles.down} />}
            <span>Avg daily: {formatCompact(avgDailySpend)}</span>
          </div>
          <div className={styles.metaItem}>
            <span className={styles.muted}>Balance: {formatCompact(totalBalance)}</span>
          </div>
        </div>
      </div>

      <div className={styles.bar}>
        <div
          className={styles.barFill}
          style={{
            width: `${Math.min((safeToSpend / (totalBalance || 1)) * 100, 100)}%`,
            background: isHealthy ? 'var(--green)' : 'var(--yellow)',
          }}
        />
      </div>
    </div>
  );
};

export default SafeToSpendCard;
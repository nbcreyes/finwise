import { Trash2, Pencil, Target } from 'lucide-react';
import { formatCurrency, formatRelativeDate, getCategoryColor } from '../../utils/formatters';
import Badge from '../ui/Badge';
import styles from './TransactionItem.module.css';

const TransactionItem = ({ transaction, onDelete, onEdit }) => {
  const isIncome = transaction.type === 'income';
  const color = getCategoryColor(transaction.category);
  const currency = transaction.currency || 'PHP';
  const displayAmount = formatCurrency(transaction.amount, currency);

  return (
    <div className={styles.item}>
      <div className={styles.dot} style={{ background: color }} />

      <div className={styles.info}>
        <div className={styles.top}>
          <span className={styles.desc}>
            {transaction.description || transaction.merchant || transaction.category}
          </span>
          {transaction.isAnomaly && <Badge variant="warning">Unusual</Badge>}
          {transaction.isRecurring && <Badge variant="info">Recurring</Badge>}
          {transaction.linkedGoal && (
            <span
              className={styles.goalBadge}
              style={{ background: (transaction.linkedGoal.color || '#10B981') + '22', color: transaction.linkedGoal.color || '#10B981' }}
            >
              <Target size={10} />
              {transaction.linkedGoal.name}
            </span>
          )}
        </div>
        <div className={styles.meta}>
          <span className={styles.category}>{transaction.category}</span>
          <span className={styles.sep}>·</span>
          <span className={styles.date}>{formatRelativeDate(transaction.date)}</span>
          {transaction.account?.name && (
            <>
              <span className={styles.sep}>·</span>
              <span className={styles.account}>{transaction.account.name}</span>
            </>
          )}
        </div>
      </div>

      <div className={styles.amountGroup}>
        <span className={[styles.amount, isIncome ? styles.income : styles.expense].join(' ')}>
          {isIncome ? '+' : '-'}{displayAmount}
        </span>
        {currency !== 'PHP' && transaction.amountInPHP && (
          <span className={styles.amountPHP}>
            ≈ {formatCurrency(transaction.amountInPHP, 'PHP')}
          </span>
        )}
      </div>

      <div className={styles.actions}>
        <button className={styles.actionBtn} onClick={() => onEdit(transaction)}>
          <Pencil size={14} />
        </button>
        <button className={styles.actionBtn} onClick={() => onDelete(transaction._id)}>
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
};

export default TransactionItem;
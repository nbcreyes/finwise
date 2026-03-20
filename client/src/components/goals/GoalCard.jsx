import { Target, Calendar, TrendingUp, Pencil, Trash2, ArrowUpRight } from 'lucide-react';
import { formatPHP, formatDate, formatPercent } from '../../utils/formatters';
import Button from '../ui/Button';
import styles from './GoalCard.module.css';

const GoalCard = ({ goal, onContribute, onEdit, onDelete }) => {
  const pct = goal.progressPercent ?? 0;
  const isComplete = goal.isCompleted;
  const remaining = goal.remaining ?? (goal.targetAmount - goal.currentAmount);

  return (
    <div className={[styles.card, isComplete ? styles.completed : ''].join(' ')}>
      <div className={styles.top}>
        <div
          className={styles.iconWrap}
          style={{ background: goal.color + '22', color: goal.color }}
        >
          <Target size={18} />
        </div>

        <div className={styles.titleGroup}>
          <span className={styles.name}>{goal.name}</span>
          <span className={styles.type}>{goal.type?.replace('_', ' ')}</span>
        </div>

        <div className={styles.cardActions}>
          <button className={styles.iconBtn} onClick={() => onEdit(goal)}>
            <Pencil size={13} />
          </button>
          <button
            className={[styles.iconBtn, styles.danger].join(' ')}
            onClick={() => onDelete(goal._id)}
          >
            <Trash2 size={13} />
          </button>
        </div>

        {isComplete && <span className={styles.completedBadge}>Complete</span>}
      </div>

      <div className={styles.amounts}>
        <span className={styles.current}>{formatPHP(goal.currentAmount)}</span>
        <span className={styles.sep}>/</span>
        <span className={styles.target}>{formatPHP(goal.targetAmount)}</span>
      </div>

      <div className={styles.barTrack}>
        <div
          className={styles.barFill}
          style={{
            width: `${pct}%`,
            background: isComplete ? 'var(--green)' : goal.color,
          }}
        />
      </div>

      <div className={styles.footer}>
        <div className={styles.footerItem}>
          <TrendingUp size={13} />
          <span>{formatPercent(pct)} saved</span>
        </div>
        {goal.predictedCompletion && !isComplete && (
          <div className={styles.footerItem}>
            <Calendar size={13} />
            <span>Est. {formatDate(goal.predictedCompletion)}</span>
          </div>
        )}
      </div>

      {!isComplete && (
        <div className={styles.remaining}>
          <span className={styles.remainingLabel}>Remaining</span>
          <span className={styles.remainingAmount}>{formatPHP(remaining)}</span>
        </div>
      )}

      {!isComplete && (
        <div className={styles.cardButtons}>
          <Button size="sm" variant="secondary" fullWidth onClick={() => onContribute(goal)}>
            Add Contribution
          </Button>
          <button
            className={styles.linkBtn}
            onClick={() => onContribute(goal, true)}
            title="Link a transaction to this goal"
          >
            <ArrowUpRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
};

export default GoalCard;
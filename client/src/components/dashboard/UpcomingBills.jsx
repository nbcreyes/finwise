import { Repeat } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import styles from './UpcomingBills.module.css';

const UpcomingBills = ({ bills = [] }) => {
  if (bills.length === 0) return <p className={styles.empty}>No upcoming recurring bills found.</p>;

  return (
    <div className={styles.list}>
      {bills.map((bill) => (
        <div key={bill._id} className={styles.item}>
          <div className={styles.icon}><Repeat size={14} /></div>
          <div className={styles.info}>
            <span className={styles.name}>{bill.description || bill.category}</span>
            <span className={styles.freq}>{bill.recurringFrequency}</span>
          </div>
          <span className={styles.amount}>-{formatCurrency(bill.amount)}</span>
        </div>
      ))}
    </div>
  );
};

export default UpcomingBills;
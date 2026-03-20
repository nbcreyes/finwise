import { formatCurrency } from '../../utils/formatters';
import styles from './BalanceCard.module.css';

const BalanceCard = ({ account }) => (
  <div className={styles.card} style={{ borderColor: account.color + '44' }}>
    <div className={styles.dot} style={{ background: account.color }} />
    <div className={styles.info}>
      <span className={styles.name}>{account.name}</span>
      <span className={styles.type}>{account.type}</span>
    </div>
    <span className={styles.balance}>{formatCurrency(account.balance)}</span>
  </div>
);

export default BalanceCard;
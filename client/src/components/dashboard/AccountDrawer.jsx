import { useEffect, useState } from 'react';
import { X, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import api from '../../api/axios';
import { formatCurrency, formatPHP, formatRelativeDate, getCategoryColor } from '../../utils/formatters';
import styles from './AccountDrawer.module.css';

const AccountDrawer = ({ account, onClose }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!account) return;
    setLoading(true);
    api.get('/transactions', {
      params: { account: account._id, limit: 10 },
    }).then((r) => {
      setTransactions(r.data.data.transactions);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [account]);

  if (!account) return null;

  return (
    <>
      <div className={styles.overlay} onClick={onClose} />
      <div className={styles.drawer}>
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.dot} style={{ background: account.color }} />
            <div>
              <p className={styles.name}>{account.name}</p>
              <p className={styles.type}>{account.type} · {account.currency}</p>
            </div>
          </div>
          <button className={styles.close} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className={styles.balanceSection}>
          <div className={styles.balanceCard}>
            <span className={styles.balanceLabel}>Current Balance</span>
            <span className={styles.balanceValue}>
              {formatCurrency(account.balance, account.currency)}
            </span>
            {account.currency !== 'PHP' && (
              <span className={styles.balancePHP}>
                ≈ {formatPHP(account.balanceInPHP || 0)}
              </span>
            )}
          </div>
        </div>

        <div className={styles.txSection}>
          <p className={styles.txTitle}>Recent Transactions</p>

          {loading && (
            <div className={styles.loading}>Loading...</div>
          )}

          {!loading && transactions.length === 0 && (
            <div className={styles.empty}>No transactions for this account yet.</div>
          )}

          <div className={styles.txList}>
            {transactions.map((tx) => {
              const isIncome = tx.type === 'income';
              const color = getCategoryColor(tx.category);
              return (
                <div key={tx._id} className={styles.txRow}>
                  <div
                    className={styles.txIcon}
                    style={{ background: color + '22', color }}
                  >
                    {isIncome
                      ? <ArrowUpRight size={13} />
                      : <ArrowDownLeft size={13} />}
                  </div>
                  <div className={styles.txInfo}>
                    <span className={styles.txDesc}>
                      {tx.description || tx.merchant || tx.category}
                    </span>
                    <span className={styles.txMeta}>
                      {tx.category} · {formatRelativeDate(tx.date)}
                    </span>
                  </div>
                  <span
                    className={styles.txAmount}
                    style={{ color: isIncome ? 'var(--green)' : 'var(--text-primary)' }}
                  >
                    {isIncome ? '+' : '-'}{formatCurrency(tx.amount, tx.currency || 'PHP')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
};

export default AccountDrawer;
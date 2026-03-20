import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboard } from '../store/slices/dashboardSlice';
import Layout from '../components/layout/Layout';
import SafeToSpendCard from '../components/dashboard/SafeToSpendCard';
import AlertsPanel from '../components/dashboard/AlertsPanel';
import ForecastChart from '../components/dashboard/ForecastChart';
import UpcomingBills from '../components/dashboard/UpcomingBills';
import TransactionItem from '../components/transactions/TransactionItem';
import AccountDrawer from '../components/dashboard/AccountDrawer';
import EmptyState from '../components/ui/EmptyState';
import { DashboardSkeleton } from '../components/ui/Skeleton';
import { formatPHP, formatCompact, formatCurrency } from '../utils/formatters';
import styles from './Dashboard.module.css';

const StatCard = ({ label, value, sub, color }) => (
  <div className={styles.statCard}>
    <span className={styles.statLabel}>{label}</span>
    <span className={styles.statValue} style={{ color }}>{value}</span>
    {sub && <span className={styles.statSub}>{sub}</span>}
  </div>
);

const AccountCard = ({ account, onClick }) => (
  <div className={styles.accountRow} onClick={() => onClick(account)}>
    <div className={styles.accountDot} style={{ background: account.color }} />
    <div className={styles.accountInfo}>
      <span className={styles.accountName}>{account.name}</span>
      <span className={styles.accountType}>{account.type} · {account.currency}</span>
    </div>
    <div className={styles.accountBalances}>
      <span className={styles.accountBalance}>
        {formatCurrency(account.balance, account.currency)}
      </span>
      {account.currency !== 'PHP' && (
        <span className={styles.accountBalancePHP}>
          ≈ {formatPHP(account.balanceInPHP || 0)}
        </span>
      )}
    </div>
  </div>
);

const Dashboard = () => {
  const dispatch = useDispatch();
  const { data, loading } = useSelector((s) => s.dashboard);
  const [selectedAccount, setSelectedAccount] = useState(null);

  useEffect(() => { dispatch(fetchDashboard()); }, [dispatch]);

  if (loading && !data) {
    return (
      <Layout title="Dashboard">
        <DashboardSkeleton />
      </Layout>
    );
  }

  const riskColor =
    data?.forecast?.riskLevel === 'low' ? 'var(--green)'
    : data?.forecast?.riskLevel === 'medium' ? 'var(--yellow)'
    : 'var(--red)';

  return (
    <Layout title="Dashboard">
      <div className={styles.grid}>

        <SafeToSpendCard data={data?.safeToSpend} />

        <div className={styles.statsRow}>
          <StatCard
            label="30-Day Projection"
            value={formatCompact(data?.forecast?.forecast30?.endBalance ?? 0)}
            sub="Projected end balance"
            color={riskColor}
          />
          <StatCard
            label="Risk Level"
            value={data?.forecast?.riskLevel?.toUpperCase() ?? 'N/A'}
            sub="Based on spending trend"
            color={riskColor}
          />
          <StatCard
            label="Daily Burn Rate"
            value={formatCompact(data?.safeToSpend?.avgDailySpend ?? 0)}
            sub="Average daily spending"
          />
          <StatCard
            label="Upcoming Bills"
            value={formatCompact(data?.safeToSpend?.upcomingObligations ?? 0)}
            sub="Next 30 days"
            color="var(--yellow)"
          />
        </div>

        {data?.alerts?.length > 0 && (
          <AlertsPanel alerts={data.alerts} />
        )}

        <div className={styles.twoCol}>
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>30-Day Balance Forecast</h3>
            <ForecastChart data={data?.forecast?.forecast30?.data ?? []} days={30} />
          </div>
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Upcoming Bills</h3>
            <UpcomingBills bills={data?.upcomingBills ?? []} />
          </div>
        </div>

        <div className={styles.twoCol}>
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Accounts</h3>
            {(!data?.accounts || data.accounts.length === 0) ? (
              <EmptyState
                type="accounts"
                title="No accounts yet"
                description="Add your bank accounts or wallets in Settings."
              />
            ) : (
              <div className={styles.list}>
                {data.accounts.map((a) => (
                  <AccountCard
                    key={a._id}
                    account={a}
                    onClick={setSelectedAccount}
                  />
                ))}
              </div>
            )}
          </div>

          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Recent Transactions</h3>
            {(!data?.recentTransactions || data.recentTransactions.length === 0) ? (
              <EmptyState
                type="transactions"
                title="No transactions yet"
                description="Add your first transaction to get started."
              />
            ) : (
              <div className={styles.list}>
                {data.recentTransactions.map((tx) => (
                  <TransactionItem
                    key={tx._id}
                    transaction={tx}
                    onDelete={() => {}}
                    onEdit={() => {}}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      <AccountDrawer
        account={selectedAccount}
        onClose={() => setSelectedAccount(null)}
      />
    </Layout>
  );
};

export default Dashboard;
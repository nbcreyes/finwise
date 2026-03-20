import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { fetchTransactions, deleteTransaction } from '../store/slices/transactionSlice';
import Layout from '../components/layout/Layout';
import TransactionItem from '../components/transactions/TransactionItem';
import TransactionForm from '../components/transactions/TransactionForm';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import Select from '../components/ui/Select';
import DatePicker from '../components/ui/DatePicker';
import Input from '../components/ui/Input';
import EmptyState from '../components/ui/EmptyState';
import { exportTransactionsPDF } from '../utils/exportPDF';
import { Download } from 'lucide-react';
import styles from './Transactions.module.css';
import api from '../api/axios';

const TYPE_OPTIONS = [
  { value: '', label: 'All types' },
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
  { value: 'transfer', label: 'Transfer' },
];

const Transactions = () => {
  const dispatch = useDispatch();
  const { items, total, pages, loading } = useSelector((s) => s.transactions);
  const { user } = useSelector((s) => s.auth);

  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [accountFilter, setAccountFilter] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [page, setPage] = useState(1);
  const [accounts, setAccounts] = useState([]);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    api.get('/accounts').then((r) => setAccounts(r.data.data.accounts)).catch(() => {});
  }, []);

  useEffect(() => {
    dispatch(fetchTransactions({
      page, limit: 25, search, type,
      startDate, endDate, account: accountFilter,
      minAmount, maxAmount,
    }));
  }, [dispatch, page, search, type, startDate, endDate, accountFilter, minAmount, maxAmount]);

  const handleDelete = (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    dispatch(deleteTransaction(id));
  };

  const handleEdit = (transaction) => {
    setEditData(transaction);
    setShowForm(true);
  };

  const handleClose = () => {
    setShowForm(false);
    setEditData(null);
    dispatch(fetchTransactions({ page, limit: 25, search, type, startDate, endDate }));
  };

  const handleExportPDF = async () => {
    setExporting(true);
    try {
      const res = await api.get('/transactions', {
        params: { limit: 1000, type, startDate, endDate, search },
      });
      exportTransactionsPDF(res.data.data.transactions, user, { type, startDate, endDate });
    } catch {}
    setExporting(false);
  };

  const clearFilters = () => {
    setSearch(''); setType(''); setStartDate(''); setEndDate('');
    setAccountFilter(''); setMinAmount(''); setMaxAmount('');
    setPage(1);
  };

  const hasFilters = search || type || startDate || endDate || accountFilter || minAmount || maxAmount;

  const accountOptions = [
    { value: '', label: 'All accounts' },
    ...accounts.map((a) => ({ value: a._id, label: a.name })),
  ];

  return (
    <Layout title="Transactions">
      <div className={styles.wrapper}>
        <div className={styles.toolbar}>
          <div className={styles.searchRow}>
            <div className={styles.searchWrap}>
              <Search size={16} className={styles.searchIcon} />
              <input
                className={styles.searchInput}
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>

            <button
              className={[styles.filterToggle, showFilters ? styles.filterToggleActive : ''].join(' ')}
              onClick={() => setShowFilters((p) => !p)}
            >
              <SlidersHorizontal size={15} />
              Filters
              {hasFilters && <span className={styles.filterDot} />}
            </button>
          </div>

          <div className={styles.toolbarActions}>
            <Button variant="secondary" size="sm" onClick={handleExportPDF} loading={exporting}>
              <Download size={15} />Export PDF
            </Button>
            <Button onClick={() => { setEditData(null); setShowForm(true); }} size="sm">
              <Plus size={16} />Add Transaction
            </Button>
          </div>
        </div>

        {showFilters && (
          <div className={styles.filtersPanel}>
            <div className={styles.filtersGrid}>
              <Select
                label="Type"
                value={type}
                onChange={(v) => { setType(v); setPage(1); }}
                options={TYPE_OPTIONS}
              />
              <Select
                label="Account"
                value={accountFilter}
                onChange={(v) => { setAccountFilter(v); setPage(1); }}
                options={accountOptions}
              />
              <DatePicker
                label="From date"
                value={startDate}
                onChange={(v) => { setStartDate(v); setPage(1); }}
                placeholder="Start date"
              />
              <DatePicker
                label="To date"
                value={endDate}
                onChange={(v) => { setEndDate(v); setPage(1); }}
                placeholder="End date"
              />
              <Input
                label="Min Amount (₱)"
                type="number"
                prefix="₱"
                placeholder="0"
                value={minAmount}
                onChange={(e) => { setMinAmount(e.target.value); setPage(1); }}
              />
              <Input
                label="Max Amount (₱)"
                type="number"
                prefix="₱"
                placeholder="Any"
                value={maxAmount}
                onChange={(e) => { setMaxAmount(e.target.value); setPage(1); }}
              />
            </div>

            {hasFilters && (
              <button className={styles.clearFiltersBtn} onClick={clearFilters}>
                <X size={13} />Clear all filters
              </button>
            )}
          </div>
        )}

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <span className={styles.count}>{total} transactions</span>
            {hasFilters && (
              <button className={styles.clearFilters} onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>

          {loading && items.length === 0 && <p className={styles.state}>Loading...</p>}

          {!loading && items.length === 0 && (
            <EmptyState
              type={hasFilters ? 'search' : 'transactions'}
              title={hasFilters ? 'No results found' : 'No transactions yet'}
              description={
                hasFilters
                  ? 'Try adjusting your filters.'
                  : 'Add your first transaction to start tracking.'
              }
              action={!hasFilters ? () => { setEditData(null); setShowForm(true); } : null}
              actionLabel="Add Transaction"
            />
          )}

          <div className={styles.list}>
            {items.map((tx) => (
              <TransactionItem
                key={tx._id}
                transaction={tx}
                onDelete={handleDelete}
                onEdit={handleEdit}
              />
            ))}
          </div>

          {pages > 1 && (
            <div className={styles.pagination}>
              <Button size="sm" variant="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>
                Previous
              </Button>
              <span className={styles.pageInfo}>Page {page} of {pages}</span>
              <Button size="sm" variant="secondary" disabled={page === pages} onClick={() => setPage(page + 1)}>
                Next
              </Button>
            </div>
          )}
        </div>

        <Modal isOpen={showForm} onClose={handleClose} title={editData ? 'Edit Transaction' : 'New Transaction'}>
          <TransactionForm onClose={handleClose} accounts={accounts} editData={editData} />
        </Modal>
      </div>
    </Layout>
  );
};

export default Transactions;
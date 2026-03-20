import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Target } from 'lucide-react';
import { createTransaction } from '../../store/slices/transactionSlice';
import { fetchDashboard } from '../../store/slices/dashboardSlice';
import { TRANSACTION_CATEGORIES, RECURRING_FREQUENCIES } from '../../utils/constants';
import { convertToPHP, formatPHP } from '../../utils/formatters';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Select from '../ui/Select';
import DatePicker from '../ui/DatePicker';
import CurrencyInput from '../ui/CurrencyInput';
import api from '../../api/axios';
import styles from './TransactionForm.module.css';

const TransactionForm = ({ onClose, accounts = [], editData = null }) => {
  const dispatch = useDispatch();
  const { loading } = useSelector((s) => s.transactions);
  const { data: dashData } = useSelector((s) => s.dashboard);
  const rates = dashData?.rates || {};

  const [form, setForm] = useState({
    type: 'expense',
    amount: '',
    currency: 'PHP',
    category: '',
    description: '',
    merchant: '',
    account: accounts[0]?._id || '',
    date: new Date().toISOString().split('T')[0],
    isRecurring: false,
    recurringFrequency: 'monthly',
    tags: '',
    linkedGoal: '',
  });

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [goals, setGoals] = useState([]);

  useEffect(() => {
    api.get('/goals').then((r) => {
      const active = r.data.data.goals.filter((g) => !g.isCompleted);
      setGoals(active);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (editData) {
      setForm({
        type: editData.type || 'expense',
        amount: editData.amount?.toString() || '',
        currency: editData.currency || 'PHP',
        category: editData.category || '',
        description: editData.description || '',
        merchant: editData.merchant || '',
        account: editData.account?._id || editData.account || accounts[0]?._id || '',
        date: editData.date
          ? new Date(editData.date).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        isRecurring: editData.isRecurring || false,
        recurringFrequency: editData.recurringFrequency || 'monthly',
        tags: editData.tags?.join(', ') || '',
        linkedGoal: editData.linkedGoal?._id || editData.linkedGoal || '',
      });
    }
  }, [editData]);

  const set = (key, val) => setForm((p) => ({ ...p, [key]: val }));

  const amountInPHP =
    form.amount && !isNaN(form.amount)
      ? convertToPHP(Number(form.amount), form.currency, rates)
      : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) {
      return setError('Please enter a valid amount.');
    }
    if (!form.category) return setError('Please select a category.');
    if (!form.account) return setError('Please select an account.');

    const payload = {
      ...form,
      amount: Number(form.amount),
      tags: form.tags
        ? form.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [],
      recurringFrequency: form.isRecurring ? form.recurringFrequency : null,
      linkedGoal: form.linkedGoal || null,
    };

    setSaving(true);
    try {
      if (editData) {
        await api.patch(`/transactions/${editData._id}`, payload);
      } else {
        const result = await dispatch(createTransaction(payload));
        if (result.error) {
          setSaving(false);
          return setError(result.payload || 'Failed to save transaction.');
        }
      }
      dispatch(fetchDashboard());
      onClose();
    } catch {
      setError('Failed to save transaction.');
    }
    setSaving(false);
  };

  const typeOptions = [
    { value: 'expense', label: 'Expense' },
    { value: 'income', label: 'Income' },
    { value: 'transfer', label: 'Transfer' },
  ];

  const categoryOptions = (TRANSACTION_CATEGORIES[form.type] || []).map((c) => ({
    value: c,
    label: c,
  }));

  const accountOptions = accounts.map((a) => ({
    value: a._id,
    label: a.name,
    sub: a.type,
  }));

  const freqOptions = RECURRING_FREQUENCIES.map((f) => ({
    value: f.value,
    label: f.label,
  }));

  const goalOptions = [
    { value: '', label: 'No goal linked' },
    ...goals.map((g) => ({
      value: g._id,
      label: g.name,
      sub: `${formatPHP(g.currentAmount)} / ${formatPHP(g.targetAmount)}`,
    })),
  ];

  const selectedGoal = goals.find((g) => g._id === form.linkedGoal);

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.typeToggle}>
        {typeOptions.map((t) => (
          <button
            key={t.value}
            type="button"
            className={[
              styles.typeBtn,
              form.type === t.value ? styles.typeActive : '',
            ].join(' ')}
            onClick={() => { set('type', t.value); set('category', ''); set('linkedGoal', ''); }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <CurrencyInput
        label="Amount"
        amount={form.amount}
        currency={form.currency}
        onAmountChange={(v) => set('amount', v)}
        onCurrencyChange={(v) => set('currency', v)}
        amountInPHP={amountInPHP}
      />

      <Select
        label="Category"
        value={form.category}
        onChange={(v) => set('category', v)}
        options={categoryOptions}
        placeholder="Select category"
      />

      <div className={styles.grid}>
        <Input
          label="Description"
          placeholder="What was this for?"
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
        />
        <Input
          label="Merchant"
          placeholder="Store or service"
          value={form.merchant}
          onChange={(e) => set('merchant', e.target.value)}
        />
      </div>

      <div className={styles.grid}>
        <Select
          label="Account"
          value={form.account}
          onChange={(v) => set('account', v)}
          options={accountOptions}
          placeholder="Select account"
        />
        <DatePicker
          label="Date"
          value={form.date}
          onChange={(v) => set('date', v)}
        />
      </div>

      <Input
        label="Tags (comma separated)"
        placeholder="e.g. work, reimbursable"
        value={form.tags}
        onChange={(e) => set('tags', e.target.value)}
      />

      {/* Goal linking — only show for income type */}
      {form.type === 'income' && goals.length > 0 && (
        <div className={styles.goalSection}>
          <Select
            label="Link to Goal (optional)"
            value={form.linkedGoal}
            onChange={(v) => set('linkedGoal', v)}
            options={goalOptions}
            placeholder="No goal linked"
          />
          {selectedGoal && (
            <div className={styles.goalPreview}>
              <div
                className={styles.goalPreviewDot}
                style={{ background: selectedGoal.color }}
              />
              <div className={styles.goalPreviewInfo}>
                <span className={styles.goalPreviewName}>{selectedGoal.name}</span>
                <span className={styles.goalPreviewProgress}>
                  {formatPHP(selectedGoal.currentAmount)} of {formatPHP(selectedGoal.targetAmount)}
                  {' · '}
                  {Math.round(selectedGoal.progressPercent ?? 0)}% complete
                </span>
              </div>
              <Target size={16} style={{ color: selectedGoal.color }} />
            </div>
          )}
        </div>
      )}

      <div className={styles.recurring}>
        <label className={styles.checkLabel}>
          <input
            type="checkbox"
            checked={form.isRecurring}
            onChange={(e) => set('isRecurring', e.target.checked)}
            className={styles.checkbox}
          />
          Recurring transaction
        </label>

        {form.isRecurring && (
          <Select
            label="Frequency"
            value={form.recurringFrequency}
            onChange={(v) => set('recurringFrequency', v)}
            options={freqOptions}
          />
        )}
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="primary" loading={saving || loading}>
          {editData ? 'Save Changes' : 'Save Transaction'}
        </Button>
      </div>
    </form>
  );
};

export default TransactionForm;
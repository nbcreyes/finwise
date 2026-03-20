import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Plus, Trash2, Pencil } from "lucide-react";
import {
  fetchBudgets,
  createBudget,
  deleteBudget,
} from "../store/slices/budgetSlice";
import Layout from "../components/layout/Layout";
import Modal from "../components/ui/Modal";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import { TRANSACTION_CATEGORIES } from "../utils/constants";
import { formatPHP, formatPercent } from "../utils/formatters";
import api from "../api/axios";
import styles from "./Budgets.module.css";
import EmptyState from '../components/ui/EmptyState';

const BudgetBar = ({ spent, limit, alertAt = 0.8 }) => {
  const pct = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
  const color =
    pct >= 100
      ? "var(--red)"
      : pct >= alertAt * 100
        ? "var(--yellow)"
        : "var(--green)";
  return (
    <div className={styles.barTrack}>
      <div
        className={styles.barFill}
        style={{ width: `${pct}%`, background: color }}
      />
    </div>
  );
};

const BudgetForm = ({ onClose, onSubmit, loading, editData = null }) => {
  const [form, setForm] = useState({
    category: "",
    limit: "",
    period: "monthly",
    isSoftLimit: true,
    alertAt: 80,
  });

  useEffect(() => {
    if (editData) {
      setForm({
        category: editData.category || "",
        limit: editData.limit?.toString() || "",
        period: editData.period || "monthly",
        isSoftLimit: editData.isSoftLimit ?? true,
        alertAt: Math.round((editData.alertAt ?? 0.8) * 100),
      });
    }
  }, [editData]);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const categoryOptions = TRANSACTION_CATEGORIES.expense.map((c) => ({
    value: c,
    label: c,
  }));

  const periodOptions = [
    { value: "monthly", label: "Monthly" },
    { value: "weekly", label: "Weekly" },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      limit: Number(form.limit),
      alertAt: form.alertAt / 100,
    });
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <Select
        label="Category"
        value={form.category}
        onChange={(v) => set("category", v)}
        options={categoryOptions}
        placeholder="Select category"
        disabled={!!editData}
      />

      <div className={styles.grid2}>
        <Input
          label="Limit (₱)"
          type="number"
          prefix="₱"
          placeholder="5000"
          value={form.limit}
          onChange={(e) => set("limit", e.target.value)}
          required
        />
        <Select
          label="Period"
          value={form.period}
          onChange={(v) => set("period", v)}
          options={periodOptions}
          disabled={!!editData}
        />
      </div>

      <Input
        label="Alert At (%)"
        type="number"
        min="0"
        max="100"
        placeholder="80"
        hint="Get alerted when this % of the budget is spent"
        value={form.alertAt}
        onChange={(e) => set("alertAt", Number(e.target.value))}
      />

      <label className={styles.checkLabel}>
        <input
          type="checkbox"
          checked={form.isSoftLimit}
          onChange={(e) => set("isSoftLimit", e.target.checked)}
          className={styles.checkbox}
        />
        Soft limit (warn instead of block)
      </label>

      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {editData ? "Save Changes" : "Create Budget"}
        </Button>
      </div>
    </form>
  );
};

const Budgets = () => {
  const dispatch = useDispatch();
  const { items, loading } = useSelector((s) => s.budgets);
  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dispatch(fetchBudgets());
  }, [dispatch]);

  const handleCreate = async (data) => {
    const r = await dispatch(createBudget(data));
    if (!r.error) {
      setShowForm(false);
      setEditData(null);
    }
  };

  const handleUpdate = async (data) => {
    setSaving(true);
    await api.patch(`/budgets/${editData._id}`, data).catch(() => {});
    setSaving(false);
    setShowForm(false);
    setEditData(null);
    dispatch(fetchBudgets());
  };

  const handleClose = () => {
    setShowForm(false);
    setEditData(null);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this budget?")) return;
    dispatch(deleteBudget(id));
  };

  const totalBudgeted = items.reduce((s, b) => s + b.limit, 0);
  const totalSpent = items.reduce((s, b) => s + b.spent, 0);

  return (
    <Layout title="Budgets">
      <div className={styles.wrapper}>
        <div className={styles.header}>
          <div className={styles.summaryCards}>
            <div className={styles.summaryCard}>
              <span className={styles.summaryLabel}>Total Budgeted</span>
              <span className={styles.summaryValue}>
                {formatPHP(totalBudgeted)}
              </span>
            </div>
            <div className={styles.summaryCard}>
              <span className={styles.summaryLabel}>Total Spent</span>
              <span
                className={styles.summaryValue}
                style={{
                  color:
                    totalSpent > totalBudgeted
                      ? "var(--red)"
                      : "var(--text-primary)",
                }}
              >
                {formatPHP(totalSpent)}
              </span>
            </div>
            <div className={styles.summaryCard}>
              <span className={styles.summaryLabel}>Remaining</span>
              <span
                className={styles.summaryValue}
                style={{ color: "var(--green)" }}
              >
                {formatPHP(Math.max(totalBudgeted - totalSpent, 0))}
              </span>
            </div>
          </div>
          <Button
            onClick={() => {
              setEditData(null);
              setShowForm(true);
            }}
            size="sm"
          >
            <Plus size={16} />
            New Budget
          </Button>
        </div>

        {items.length === 0 && !loading && (
          <EmptyState
            type="budgets"
            title="No budgets yet"
            description="Set spending limits by category to stay on track."
            action={() => {
              setEditData(null);
              setShowForm(true);
            }}
            actionLabel="Create Budget"
          />
        )}

        <div className={styles.list}>
          {items.map((b) => (
            <div key={b._id} className={styles.budgetRow}>
              <div className={styles.budgetLeft}>
                <span className={styles.budgetName}>{b.category}</span>
                <span className={styles.budgetPeriod}>
                  {b.period} · {b.isSoftLimit ? "Soft limit" : "Hard limit"}
                </span>
              </div>

              <div className={styles.budgetCenter}>
                <BudgetBar
                  spent={b.spent}
                  limit={b.limit}
                  alertAt={b.alertAt}
                />
                <div className={styles.budgetMeta}>
                  <span>{formatPHP(b.spent)} spent</span>
                  <span>{formatPercent(b.percentUsed ?? 0)}</span>
                  <span>{formatPHP(b.limit)} limit</span>
                </div>
              </div>

              <div className={styles.rowActions}>
                <button
                  className={styles.iconBtn}
                  onClick={() => {
                    setEditData(b);
                    setShowForm(true);
                  }}
                >
                  <Pencil size={14} />
                </button>
                <button
                  className={[styles.iconBtn, styles.danger].join(" ")}
                  onClick={() => handleDelete(b._id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <Modal
          isOpen={showForm}
          onClose={handleClose}
          title={editData ? "Edit Budget" : "New Budget"}
        >
          <BudgetForm
            onClose={handleClose}
            onSubmit={editData ? handleUpdate : handleCreate}
            loading={loading || saving}
            editData={editData}
          />
        </Modal>
      </div>
    </Layout>
  );
};

export default Budgets;

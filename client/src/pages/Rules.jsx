import { useEffect, useState } from "react";
import {
  Plus,
  Zap,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Pencil,
} from "lucide-react";
import Layout from "../components/layout/Layout";
import Modal from "../components/ui/Modal";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import Badge from "../components/ui/Badge";
import api from "../api/axios";
import styles from "./Rules.module.css";
import EmptyState from '../components/ui/EmptyState';

const TRIGGER_OPTIONS = [
  { value: "balance_below", label: "Balance drops below" },
  { value: "balance_above", label: "Balance rises above" },
  { value: "daily_spend_above", label: "Daily spending exceeds" },
  { value: "category_spend_above", label: "Category spending exceeds" },
  { value: "transaction_amount_above", label: "Single transaction above" },
];

const ACTION_OPTIONS = [
  { value: "notify", label: "Send Notification" },
  { value: "allocate_to_goal", label: "Allocate to Goal" },
];

const FREQUENCY_OPTIONS = [
  { value: "realtime", label: "Real-time" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
];

const RuleForm = ({ onClose, onSubmit, loading, editData = null }) => {
  const [form, setForm] = useState({
    name: "",
    triggerType: "balance_below",
    triggerValue: "",
    actionType: "notify",
    frequency: "realtime",
  });

  useEffect(() => {
    if (editData) {
      setForm({
        name: editData.name || "",
        triggerType: editData.triggerType || "balance_below",
        triggerValue: editData.triggerValue?.toString() || "",
        actionType: editData.actionType || "notify",
        frequency: editData.frequency || "realtime",
      });
    }
  }, [editData]);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...form, triggerValue: Number(form.triggerValue) });
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <Input
        label="Rule Name"
        placeholder="Low balance alert"
        value={form.name}
        onChange={(e) => set("name", e.target.value)}
        required
      />

      <Select
        label="Trigger"
        value={form.triggerType}
        onChange={(v) => set("triggerType", v)}
        options={TRIGGER_OPTIONS}
      />

      <Input
        label="Trigger Value (₱)"
        type="number"
        prefix="₱"
        placeholder="5000"
        value={form.triggerValue}
        onChange={(e) => set("triggerValue", e.target.value)}
        required
      />

      <Select
        label="Action"
        value={form.actionType}
        onChange={(v) => set("actionType", v)}
        options={ACTION_OPTIONS}
      />

      <Select
        label="Check Frequency"
        value={form.frequency}
        onChange={(v) => set("frequency", v)}
        options={FREQUENCY_OPTIONS}
      />

      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {editData ? "Save Changes" : "Create Rule"}
        </Button>
      </div>
    </form>
  );
};

const Rules = () => {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState(null);

  const load = () => {
    api
      .get("/rules")
      .then((r) => setRules(r.data.data.rules))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (data) => {
    setLoading(true);
    await api.post("/rules", data).catch(() => {});
    setLoading(false);
    setShowForm(false);
    setEditData(null);
    load();
  };

  const handleUpdate = async (data) => {
    setLoading(true);
    await api.patch(`/rules/${editData._id}`, data).catch(() => {});
    setLoading(false);
    setShowForm(false);
    setEditData(null);
    load();
  };

  const handleClose = () => {
    setShowForm(false);
    setEditData(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this rule?")) return;
    await api.delete(`/rules/${id}`).catch(() => {});
    load();
  };

  const handleToggle = async (id) => {
    await api.patch(`/rules/${id}/toggle`).catch(() => {});
    load();
  };

  const getTriggerLabel = (type) =>
    TRIGGER_OPTIONS.find((o) => o.value === type)?.label || type;

  return (
    <Layout title="Rules">
      <div className={styles.wrapper}>
        <div className={styles.header}>
          <p className={styles.sub}>{rules.length} rules configured</p>
          <Button
            onClick={() => {
              setEditData(null);
              setShowForm(true);
            }}
            size="sm"
          >
            <Plus size={16} />
            New Rule
          </Button>
        </div>

        {rules.length === 0 && (
          <EmptyState
            type="rules"
            title="No rules yet"
            description="Automate alerts and actions based on your balance or spending."
            action={() => {
              setEditData(null);
              setShowForm(true);
            }}
            actionLabel="Create Rule"
          />
        )}

        <div className={styles.list}>
          {rules.map((r) => (
            <div
              key={r._id}
              className={[
                styles.ruleCard,
                !r.isActive ? styles.inactive : "",
              ].join(" ")}
            >
              <div className={styles.ruleLeft}>
                <div className={styles.ruleIcon}>
                  <Zap size={16} />
                </div>
                <div className={styles.ruleInfo}>
                  <span className={styles.ruleName}>{r.name}</span>
                  <span className={styles.ruleMeta}>
                    {getTriggerLabel(r.triggerType)} ₱
                    {r.triggerValue.toLocaleString()} —{" "}
                    {r.actionType.replace("_", " ")}
                  </span>
                </div>
              </div>

              <div className={styles.ruleRight}>
                <Badge variant={r.isActive ? "success" : "default"}>
                  {r.isActive ? "Active" : "Paused"}
                </Badge>
                <span className={styles.triggerCount}>
                  {r.triggerCount} triggers
                </span>
                <button
                  className={styles.iconBtn}
                  onClick={() => handleToggle(r._id)}
                >
                  {r.isActive ? (
                    <ToggleRight size={20} style={{ color: "var(--green)" }} />
                  ) : (
                    <ToggleLeft
                      size={20}
                      style={{ color: "var(--text-muted)" }}
                    />
                  )}
                </button>
                <button
                  className={styles.iconBtn}
                  onClick={() => {
                    setEditData(r);
                    setShowForm(true);
                  }}
                >
                  <Pencil size={15} style={{ color: "var(--text-muted)" }} />
                </button>
                <button
                  className={styles.iconBtn}
                  onClick={() => handleDelete(r._id)}
                >
                  <Trash2 size={15} style={{ color: "var(--text-muted)" }} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <Modal
          isOpen={showForm}
          onClose={handleClose}
          title={editData ? "Edit Rule" : "New Automation Rule"}
        >
          <RuleForm
            onClose={handleClose}
            onSubmit={editData ? handleUpdate : handleCreate}
            loading={loading}
            editData={editData}
          />
        </Modal>
      </div>
    </Layout>
  );
};

export default Rules;

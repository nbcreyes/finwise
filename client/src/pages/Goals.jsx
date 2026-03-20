import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Plus } from "lucide-react";
import {
  fetchGoals,
  createGoal,
  deleteGoal,
  contributeToGoal,
} from "../store/slices/goalSlice";
import Layout from "../components/layout/Layout";
import GoalCard from "../components/goals/GoalCard";
import Modal from "../components/ui/Modal";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import DatePicker from "../components/ui/DatePicker";
import { GOAL_TYPES } from "../utils/constants";
import { formatPHP } from "../utils/formatters";
import api from "../api/axios";
import styles from "./Goals.module.css";
import EmptyState from '../components/ui/EmptyState';

const GoalForm = ({ onClose, onSubmit, loading, editData = null }) => {
  const [form, setForm] = useState({
    name: "",
    type: "custom",
    targetAmount: "",
    monthlyContribution: "",
    deadline: "",
    color: "#10B981",
    notes: "",
  });

  useEffect(() => {
    if (editData) {
      setForm({
        name: editData.name || "",
        type: editData.type || "custom",
        targetAmount: editData.targetAmount?.toString() || "",
        monthlyContribution: editData.monthlyContribution?.toString() || "",
        deadline: editData.deadline
          ? new Date(editData.deadline).toISOString().split("T")[0]
          : "",
        color: editData.color || "#10B981",
        notes: editData.notes || "",
      });
    }
  }, [editData]);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const goalTypeOptions = GOAL_TYPES.map((t) => ({
    value: t.value,
    label: t.label,
  }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      targetAmount: Number(form.targetAmount),
      monthlyContribution: Number(form.monthlyContribution),
    });
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <Input
        label="Goal Name"
        placeholder="Emergency fund, New laptop..."
        value={form.name}
        onChange={(e) => set("name", e.target.value)}
        required
      />

      <Select
        label="Type"
        value={form.type}
        onChange={(v) => set("type", v)}
        options={goalTypeOptions}
      />

      <div className={styles.grid}>
        <Input
          label="Target Amount (₱)"
          type="number"
          prefix="₱"
          placeholder="50000"
          value={form.targetAmount}
          onChange={(e) => set("targetAmount", e.target.value)}
          required
        />
        <Input
          label="Monthly Contribution (₱)"
          type="number"
          prefix="₱"
          placeholder="2000"
          value={form.monthlyContribution}
          onChange={(e) => set("monthlyContribution", e.target.value)}
        />
      </div>

      <DatePicker
        label="Deadline (optional)"
        value={form.deadline}
        onChange={(v) => set("deadline", v)}
        placeholder="Select a target date"
      />

      <Input
        label="Notes"
        placeholder="Any notes about this goal..."
        value={form.notes}
        onChange={(e) => set("notes", e.target.value)}
      />

      <div className={styles.field}>
        <label className={styles.label}>Color</label>
        <input
          type="color"
          value={form.color}
          onChange={(e) => set("color", e.target.value)}
          className={styles.colorPicker}
        />
      </div>

      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {editData ? "Save Changes" : "Create Goal"}
        </Button>
      </div>
    </form>
  );
};

const ContributeForm = ({ goal, onClose, onSubmit, loading }) => {
  const [amount, setAmount] = useState("");
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(Number(amount));
  };
  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <Input
        label="Contribution Amount (₱)"
        type="number"
        prefix="₱"
        placeholder="1000"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        required
      />
      <p className={styles.hint}>
        Remaining: {formatPHP(goal.targetAmount - goal.currentAmount)}
      </p>
      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          Contribute
        </Button>
      </div>
    </form>
  );
};

const Goals = () => {
  const dispatch = useDispatch();
  const { items, loading } = useSelector((s) => s.goals);
  const [showCreate, setShowCreate] = useState(false);
  const [editData, setEditData] = useState(null);
  const [contributeGoal, setContributeGoal] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dispatch(fetchGoals());
  }, [dispatch]);

  const handleCreate = async (data) => {
    const r = await dispatch(createGoal(data));
    if (!r.error) {
      setShowCreate(false);
      setEditData(null);
    }
  };

  const handleUpdate = async (data) => {
    setSaving(true);
    await api.patch(`/goals/${editData._id}`, data).catch(() => {});
    setSaving(false);
    setEditData(null);
    setShowCreate(false);
    dispatch(fetchGoals());
  };

  const handleEdit = (goal) => {
    setEditData(goal);
    setShowCreate(true);
  };

  const handleClose = () => {
    setShowCreate(false);
    setEditData(null);
  };

  const handleContribute = async (amount) => {
    await dispatch(contributeToGoal({ id: contributeGoal._id, amount }));
    setContributeGoal(null);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this goal?")) return;
    dispatch(deleteGoal(id));
  };

  const active = items.filter((g) => !g.isCompleted);
  const completed = items.filter((g) => g.isCompleted);

  return (
    <Layout title="Goals">
      <div className={styles.wrapper}>
        <div className={styles.header}>
          <p className={styles.sub}>
            {active.length} active · {completed.length} completed
          </p>
          <Button
            onClick={() => {
              setEditData(null);
              setShowCreate(true);
            }}
            size="sm"
          >
            <Plus size={16} />
            New Goal
          </Button>
        </div>

        {items.length === 0 && !loading && (
          <EmptyState
            type="goals"
            title="No goals yet"
            description="Set a savings goal and track your progress automatically."
            action={() => {
              setEditData(null);
              setShowCreate(true);
            }}
            actionLabel="Create Goal"
          />
        )}

        {active.length > 0 && (
          <div className={styles.goalGrid}>
            {active.map((g) => (
              <GoalCard
                key={g._id}
                goal={g}
                onContribute={setContributeGoal}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        {completed.length > 0 && (
          <>
            <h3 className={styles.sectionTitle}>Completed</h3>
            <div className={styles.goalGrid}>
              {completed.map((g) => (
                <GoalCard
                  key={g._id}
                  goal={g}
                  onContribute={() => {}}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <Modal
        isOpen={showCreate}
        onClose={handleClose}
        title={editData ? "Edit Goal" : "New Goal"}
      >
        <GoalForm
          onClose={handleClose}
          onSubmit={editData ? handleUpdate : handleCreate}
          loading={loading || saving}
          editData={editData}
        />
      </Modal>

      <Modal
        isOpen={!!contributeGoal}
        onClose={() => setContributeGoal(null)}
        title={`Contribute to ${contributeGoal?.name}`}
      >
        {contributeGoal && (
          <ContributeForm
            goal={contributeGoal}
            onClose={() => setContributeGoal(null)}
            onSubmit={handleContribute}
            loading={loading}
          />
        )}
      </Modal>
    </Layout>
  );
};

export default Goals;

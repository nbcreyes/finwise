import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Plus, Trash2, Pencil, Save } from "lucide-react";
import Layout from "../components/layout/Layout";
import Modal from "../components/ui/Modal";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import CurrencyInput from "../components/ui/CurrencyInput";
import { ACCOUNT_TYPES } from "../utils/constants";
import { formatPHP, formatCurrency, convertToPHP } from "../utils/formatters";
import api from "../api/axios";
import styles from "./Settings.module.css";

const ACCOUNT_TYPE_OPTIONS = ACCOUNT_TYPES.map((t) => ({
  value: t.value,
  label: t.label,
}));

const AccountForm = ({
  onClose,
  onSubmit,
  loading,
  editData = null,
  rates = {},
}) => {
  const [form, setForm] = useState({
    name: "",
    type: "checking",
    balance: "",
    currency: "PHP",
    institution: "",
    color: "#4F6EF7",
    includeInTotal: true,
  });

  useEffect(() => {
    if (editData) {
      setForm({
        name: editData.name || "",
        type: editData.type || "checking",
        balance: editData.balance?.toString() || "",
        currency: editData.currency || "PHP",
        institution: editData.institution || "",
        color: editData.color || "#4F6EF7",
        includeInTotal: editData.includeInTotal ?? true,
      });
    }
  }, [editData]);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const balanceInPHP =
    form.balance && !isNaN(form.balance)
      ? convertToPHP(Number(form.balance), form.currency, rates)
      : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...form, balance: Number(form.balance) });
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <Input
        label="Account Name"
        placeholder="Main Checking, GCash..."
        value={form.name}
        onChange={(e) => set("name", e.target.value)}
        required
      />

      <div className={styles.grid2}>
        <Select
          label="Type"
          value={form.type}
          onChange={(v) => set("type", v)}
          options={ACCOUNT_TYPE_OPTIONS}
        />
        <CurrencyInput
          label="Current Balance"
          amount={form.balance}
          currency={form.currency}
          onAmountChange={(v) => set("balance", v)}
          onCurrencyChange={(v) => set("currency", v)}
          amountInPHP={balanceInPHP}
        />
      </div>

      <Input
        label="Institution"
        placeholder="Bank name (optional)"
        value={form.institution}
        onChange={(e) => set("institution", e.target.value)}
      />

      <div className={styles.grid2}>
        <div className={styles.field}>
          <label className={styles.label}>Color</label>
          <input
            type="color"
            value={form.color}
            onChange={(e) => set("color", e.target.value)}
            className={styles.colorPicker}
          />
        </div>
        <label className={styles.checkLabel} style={{ marginTop: 24 }}>
          <input
            type="checkbox"
            checked={form.includeInTotal}
            onChange={(e) => set("includeInTotal", e.target.checked)}
            className={styles.checkbox}
          />
          Include in total balance
        </label>
      </div>

      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {editData ? "Save Changes" : "Add Account"}
        </Button>
      </div>
    </form>
  );
};

const Settings = () => {
  const { user } = useSelector((s) => s.auth);
  const { data: dashData } = useSelector((s) => s.dashboard);
  const rates = dashData?.rates || {};

  const [accounts, setAccounts] = useState([]);
  const [showAccountForm, setShowAccountForm] = useState(false);
  const [editAccount, setEditAccount] = useState(null);
  const [accountLoading, setAccountLoading] = useState(false);

  const [prefs, setPrefs] = useState({
    safeToSpendBuffer: 15,
    forecastDays: 30,
    alertsEnabled: true,
  });

  const [thresholds, setThresholds] = useState({
    lowBalanceAlert: 10000,
    dailySpendingAlert: 0,
  });

  const [prefsSaving, setPrefsSaving] = useState(false);
  const [prefsSaved, setPrefsSaved] = useState(false);

  useEffect(() => {
    loadAccounts();
    if (user) {
      setPrefs({
        safeToSpendBuffer: Math.round(
          (user.preferences?.safeToSpendBuffer ?? 0.15) * 100,
        ),
        forecastDays: user.preferences?.forecastDays ?? 30,
        alertsEnabled: user.preferences?.alertsEnabled ?? true,
      });
      setThresholds({
        lowBalanceAlert: user.thresholds?.lowBalanceAlert ?? 10000,
        dailySpendingAlert: user.thresholds?.dailySpendingAlert ?? 0,
      });
    }
  }, [user]);

  const loadAccounts = () => {
    api
      .get("/accounts")
      .then((r) => setAccounts(r.data.data.accounts))
      .catch(() => {});
  };

  const handleCreateAccount = async (data) => {
    setAccountLoading(true);
    await api.post("/accounts", data).catch(() => {});
    setAccountLoading(false);
    setShowAccountForm(false);
    setEditAccount(null);
    loadAccounts();
  };

  const handleUpdateAccount = async (data) => {
    setAccountLoading(true);
    await api.patch(`/accounts/${editAccount._id}`, data).catch(() => {});
    setAccountLoading(false);
    setShowAccountForm(false);
    setEditAccount(null);
    loadAccounts();
  };

  const handleDeleteAccount = async (id) => {
    if (!window.confirm("Delete this account? This cannot be undone.")) return;
    await api.delete(`/accounts/${id}`).catch(() => {});
    loadAccounts();
  };

  const handleCloseAccountForm = () => {
    setShowAccountForm(false);
    setEditAccount(null);
  };

  const handleSavePreferences = async () => {
    setPrefsSaving(true);
    await api
      .patch("/auth/preferences", {
        preferences: {
          safeToSpendBuffer: prefs.safeToSpendBuffer / 100,
          forecastDays: Number(prefs.forecastDays),
          alertsEnabled: prefs.alertsEnabled,
        },
        thresholds: {
          lowBalanceAlert: Number(thresholds.lowBalanceAlert),
          dailySpendingAlert: Number(thresholds.dailySpendingAlert),
        },
      })
      .catch(() => {});
    setPrefsSaving(false);
    setPrefsSaved(true);
    setTimeout(() => setPrefsSaved(false), 2500);
    loadAccounts();
  };

  const totalBalancePHP = accounts.reduce(
    (s, a) => s + (a.includeInTotal ? a.balanceInPHP || 0 : 0),
    0,
  );

  const RATE_CURRENCIES = [
    "USD",
    "EUR",
    "GBP",
    "JPY",
    "CAD",
    "AUD",
    "SGD",
    "HKD",
    "CNY",
  ];

  return (
    <Layout title="Settings">
      <div className={styles.wrapper}>
        {/* Accounts */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Accounts</h2>
              <p className={styles.sectionSub}>
                {accounts.length} account{accounts.length !== 1 ? "s" : ""} ·
                Total {formatPHP(totalBalancePHP)}
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setEditAccount(null);
                setShowAccountForm(true);
              }}
            >
              <Plus size={15} />
              Add Account
            </Button>
          </div>

          {accounts.length === 0 && (
            <div className={styles.empty}>
              No accounts yet. Add your first account to get started.
            </div>
          )}

          <div className={styles.accountList}>
            {accounts.map((acc) => (
              <div key={acc._id} className={styles.accountRow}>
                <div
                  className={styles.accountDot}
                  style={{ background: acc.color }}
                />
                <div className={styles.accountInfo}>
                  <span className={styles.accountName}>{acc.name}</span>
                  <span className={styles.accountMeta}>
                    {acc.type}
                    {acc.institution ? ` · ${acc.institution}` : ""}
                    {" · "}
                    {acc.currency}
                    {!acc.includeInTotal ? " · excluded" : ""}
                  </span>
                </div>
                <div className={styles.accountBalances}>
                  <span className={styles.accountBalance}>
                    {formatCurrency(acc.balance, acc.currency)}
                  </span>
                  {acc.currency !== "PHP" && (
                    <span className={styles.accountBalancePHP}>
                      ≈ {formatPHP(acc.balanceInPHP || 0)}
                    </span>
                  )}
                </div>
                <div className={styles.rowActions}>
                  <button
                    className={styles.iconBtn}
                    onClick={() => {
                      setEditAccount(acc);
                      setShowAccountForm(true);
                    }}
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    className={[styles.iconBtn, styles.danger].join(" ")}
                    onClick={() => handleDeleteAccount(acc._id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Preferences */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Preferences</h2>
              <p className={styles.sectionSub}>
                Configure how FinWise calculates your finances
              </p>
            </div>
          </div>

          <div className={styles.prefsGrid}>
            <div className={styles.prefCard}>
              <label className={styles.prefLabel}>
                Safe-to-Spend Buffer — {prefs.safeToSpendBuffer}%
              </label>
              <p className={styles.prefHint}>
                Percentage of balance reserved as a safety net
              </p>
              <input
                type="range"
                min="5"
                max="50"
                step="5"
                value={prefs.safeToSpendBuffer}
                onChange={(e) =>
                  setPrefs((p) => ({
                    ...p,
                    safeToSpendBuffer: Number(e.target.value),
                  }))
                }
                className={styles.slider}
              />
              <div className={styles.sliderLabels}>
                <span>5%</span>
                <span>50%</span>
              </div>
            </div>

            <div className={styles.prefCard}>
              <label className={styles.prefLabel}>Forecast Period</label>
              <p className={styles.prefHint}>
                How many days ahead to project your balance
              </p>
              <div className={styles.segmented}>
                {[7, 30, 90].map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={[
                      styles.segBtn,
                      prefs.forecastDays === d ? styles.segActive : "",
                    ].join(" ")}
                    onClick={() => setPrefs((p) => ({ ...p, forecastDays: d }))}
                  >
                    {d} days
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.prefCard}>
              <label className={styles.prefLabel}>Alerts</label>
              <label className={styles.checkLabel}>
                <input
                  type="checkbox"
                  checked={prefs.alertsEnabled}
                  onChange={(e) =>
                    setPrefs((p) => ({ ...p, alertsEnabled: e.target.checked }))
                  }
                  className={styles.checkbox}
                />
                Enable dashboard alerts
              </label>
            </div>
          </div>
        </section>

        {/* Alert Thresholds */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Alert Thresholds</h2>
              <p className={styles.sectionSub}>
                All thresholds are in Philippine Peso (₱)
              </p>
            </div>
          </div>

          <div className={styles.thresholdsGrid}>
            <div className={styles.prefCard}>
              <Input
                label="Low Balance Alert (₱)"
                type="number"
                prefix="₱"
                placeholder="10000"
                hint="Alert when total balance drops below this amount"
                value={thresholds.lowBalanceAlert}
                onChange={(e) =>
                  setThresholds((p) => ({
                    ...p,
                    lowBalanceAlert: e.target.value,
                  }))
                }
              />
            </div>
            <div className={styles.prefCard}>
              <Input
                label="Daily Spending Alert (₱)"
                type="number"
                prefix="₱"
                placeholder="0 = disabled"
                hint="Alert when average daily spending exceeds this amount"
                value={thresholds.dailySpendingAlert}
                onChange={(e) =>
                  setThresholds((p) => ({
                    ...p,
                    dailySpendingAlert: e.target.value,
                  }))
                }
              />
            </div>
          </div>
        </section>

        {/* Live Exchange Rates */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Live Exchange Rates</h2>
              <p className={styles.sectionSub}>
                Rates are fetched hourly. All amounts convert to Philippine Peso
                (₱).
              </p>
            </div>
          </div>

          {Object.keys(rates).length === 0 ? (
            <div className={styles.empty}>
              Rates not loaded yet. Visit the dashboard first.
            </div>
          ) : (
            <div className={styles.ratesGrid}>
              {RATE_CURRENCIES.map((currency) => {
                const rate = rates[currency];
                if (!rate) return null;
                const phpPer1 = (1 / rate).toFixed(4);
                return (
                  <div key={currency} className={styles.rateCard}>
                    <span className={styles.rateCurrency}>{currency}</span>
                    <span className={styles.rateValue}>
                      ₱
                      {Number(phpPer1).toLocaleString("en-PH", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                    <span className={styles.rateSub}>per 1 {currency}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Save */}
        <div className={styles.saveRow}>
          {prefsSaved && (
            <span className={styles.savedMsg}>Preferences saved.</span>
          )}
          <Button onClick={handleSavePreferences} loading={prefsSaving}>
            <Save size={15} />
            Save Preferences
          </Button>
        </div>
      </div>

      <Modal
        isOpen={showAccountForm}
        onClose={handleCloseAccountForm}
        title={editAccount ? "Edit Account" : "Add Account"}
      >
        <AccountForm
          onClose={handleCloseAccountForm}
          onSubmit={editAccount ? handleUpdateAccount : handleCreateAccount}
          loading={accountLoading}
          editData={editAccount}
          rates={rates}
        />
      </Modal>
    </Layout>
  );
};

export default Settings;
import { useState } from 'react';
import { TrendingUp, Plus, ArrowRight, Check } from 'lucide-react';
import CurrencyInput from '../ui/CurrencyInput';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import { ACCOUNT_TYPES } from '../../utils/constants';
import { convertToPHP } from '../../utils/formatters';
import api from '../../api/axios';
import styles from './Onboarding.module.css';

const STEPS = [
  { id: 'welcome', title: 'Welcome to FinWise' },
  { id: 'account', title: 'Add your first account' },
  { id: 'done', title: "You're all set" },
];

const ACCOUNT_TYPE_OPTIONS = ACCOUNT_TYPES.map((t) => ({ value: t.value, label: t.label }));

const Onboarding = ({ onComplete, rates = {} }) => {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [accounts, setAccounts] = useState([
    { name: '', type: 'checking', balance: '', currency: 'PHP', institution: '', color: '#4F6EF7' },
  ]);

  const updateAccount = (i, key, val) => {
    setAccounts((prev) => prev.map((a, idx) => idx === i ? { ...a, [key]: val } : a));
  };

  const addAccount = () => {
    setAccounts((prev) => [
      ...prev,
      { name: '', type: 'checking', balance: '', currency: 'PHP', institution: '', color: '#4F6EF7' },
    ]);
  };

  const removeAccount = (i) => {
    setAccounts((prev) => prev.filter((_, idx) => idx !== i));
  };

  const handleSaveAccounts = async () => {
    setLoading(true);
    for (const acc of accounts) {
      if (!acc.name || !acc.balance) continue;
      await api.post('/accounts', {
        ...acc,
        balance: Number(acc.balance),
      }).catch(() => {});
    }
    setLoading(false);
    setStep(2);
  };

  const COLORS = [
    '#4F6EF7', '#10B981', '#F59E0B', '#EF4444',
    '#A855F7', '#06B6D4', '#EC4899', '#F97316',
  ];

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        {/* Progress */}
        <div className={styles.progress}>
          {STEPS.map((s, i) => (
            <div key={s.id} className={styles.progressStep}>
              <div className={[
                styles.progressDot,
                i < step ? styles.progressDone :
                i === step ? styles.progressActive : '',
              ].join(' ')}>
                {i < step ? <Check size={12} /> : <span>{i + 1}</span>}
              </div>
              {i < STEPS.length - 1 && (
                <div className={[styles.progressLine, i < step ? styles.progressLineDone : ''].join(' ')} />
              )}
            </div>
          ))}
        </div>

        {/* Step 0 — Welcome */}
        {step === 0 && (
          <div className={styles.step}>
            <div className={styles.welcomeIcon}>
              <TrendingUp size={32} />
            </div>
            <h1 className={styles.welcomeTitle}>Welcome to FinWise</h1>
            <p className={styles.welcomeDesc}>
              Your personal financial decision engine. All amounts are tracked in Philippine Peso.
              Let's get you set up in 2 quick steps.
            </p>
            <div className={styles.features}>
              {[
                'Safe-to-spend calculation updated daily',
                'Multi-currency support with live exchange rates',
                '30-day balance forecasting',
                'Automated rules and alerts',
              ].map((f) => (
                <div key={f} className={styles.feature}>
                  <Check size={14} className={styles.featureCheck} />
                  <span>{f}</span>
                </div>
              ))}
            </div>
            <Button fullWidth onClick={() => setStep(1)}>
              Get Started <ArrowRight size={16} />
            </Button>
          </div>
        )}

        {/* Step 1 — Add accounts */}
        {step === 1 && (
          <div className={styles.step}>
            <h2 className={styles.stepTitle}>Add your accounts</h2>
            <p className={styles.stepDesc}>
              Add your bank accounts, cash, or e-wallets. You can add more later in Settings.
            </p>

            <div className={styles.accountList}>
              {accounts.map((acc, i) => (
                <div key={i} className={styles.accountForm}>
                  <div className={styles.accountFormHeader}>
                    <span className={styles.accountFormNum}>Account {i + 1}</span>
                    {accounts.length > 1 && (
                      <button
                        className={styles.removeBtn}
                        onClick={() => removeAccount(i)}
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <Input
                    label="Account Name"
                    placeholder="Main Checking, GCash..."
                    value={acc.name}
                    onChange={(e) => updateAccount(i, 'name', e.target.value)}
                  />

                  <div className={styles.formRow}>
                    <Select
                      label="Type"
                      value={acc.type}
                      onChange={(v) => updateAccount(i, 'type', v)}
                      options={ACCOUNT_TYPE_OPTIONS}
                    />
                    <CurrencyInput
                      label="Current Balance"
                      amount={acc.balance}
                      currency={acc.currency}
                      onAmountChange={(v) => updateAccount(i, 'balance', v)}
                      onCurrencyChange={(v) => updateAccount(i, 'currency', v)}
                      amountInPHP={
                        acc.balance && !isNaN(acc.balance)
                          ? convertToPHP(Number(acc.balance), acc.currency, rates)
                          : null
                      }
                    />
                  </div>

                  <div className={styles.field}>
                    <label className={styles.fieldLabel}>Color</label>
                    <div className={styles.colorPalette}>
                      {COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          className={[styles.colorDot, acc.color === c ? styles.colorDotActive : ''].join(' ')}
                          style={{ background: c }}
                          onClick={() => updateAccount(i, 'color', c)}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button className={styles.addAccountBtn} onClick={addAccount}>
              <Plus size={15} />
              Add another account
            </button>

            <div className={styles.stepActions}>
              <Button variant="ghost" onClick={() => setStep(2)}>
                Skip for now
              </Button>
              <Button
                onClick={handleSaveAccounts}
                loading={loading}
                disabled={!accounts.some((a) => a.name && a.balance)}
              >
                Save Accounts <ArrowRight size={16} />
              </Button>
            </div>
          </div>
        )}

        {/* Step 2 — Done */}
        {step === 2 && (
          <div className={styles.step}>
            <div className={styles.doneIcon}>
              <Check size={32} />
            </div>
            <h2 className={styles.stepTitle}>You're all set</h2>
            <p className={styles.stepDesc}>
              Your accounts are ready. Start by adding your first transaction
              or explore your dashboard.
            </p>
            <div className={styles.doneActions}>
              <Button fullWidth onClick={onComplete}>
                Go to Dashboard <ArrowRight size={16} />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
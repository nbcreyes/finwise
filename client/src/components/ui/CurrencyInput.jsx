import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import ReactDOM from 'react-dom';
import styles from './CurrencyInput.module.css';

const CURRENCIES = [
  { value: 'PHP', label: 'PHP', flag: '🇵🇭' },
  { value: 'USD', label: 'USD', flag: '🇺🇸' },
  { value: 'EUR', label: 'EUR', flag: '🇪🇺' },
  { value: 'GBP', label: 'GBP', flag: '🇬🇧' },
  { value: 'JPY', label: 'JPY', flag: '🇯🇵' },
  { value: 'CAD', label: 'CAD', flag: '🇨🇦' },
  { value: 'AUD', label: 'AUD', flag: '🇦🇺' },
  { value: 'SGD', label: 'SGD', flag: '🇸🇬' },
  { value: 'HKD', label: 'HKD', flag: '🇭🇰' },
  { value: 'CNY', label: 'CNY', flag: '🇨🇳' },
];

const CurrencyInput = ({
  label,
  amount,
  currency,
  onAmountChange,
  onCurrencyChange,
  placeholder = '0.00',
  error,
  hint,
  amountInPHP = null,
}) => {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0, width: 140 });
  const btnRef = useRef(null);
  const dropdownRef = useRef(null);

  const selected = CURRENCIES.find((c) => c.value === currency) || CURRENCIES[0];

  useEffect(() => {
    const handler = (e) => {
      if (
        btnRef.current && !btnRef.current.contains(e.target) &&
        dropdownRef.current && !dropdownRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const dropdownHeight = CURRENCIES.length * 38;
      const spaceBelow = window.innerHeight - rect.bottom;
      const top = spaceBelow >= dropdownHeight
        ? rect.bottom + window.scrollY + 4
        : rect.top + window.scrollY - dropdownHeight - 4;

      setPosition({
        top,
        left: rect.left + window.scrollX,
        width: 140,
      });
    }
  }, [open]);

  const dropdown = open ? ReactDOM.createPortal(
    <div
      ref={dropdownRef}
      className={styles.dropdown}
      style={{
        position: 'absolute',
        top: position.top,
        left: position.left,
        width: position.width,
        zIndex: 9999,
      }}
    >
      {CURRENCIES.map((c) => (
        <button
          key={c.value}
          type="button"
          className={[
            styles.option,
            c.value === currency ? styles.optionActive : '',
          ].join(' ')}
          onClick={() => { onCurrencyChange(c.value); setOpen(false); }}
        >
          <span className={styles.flag}>{c.flag}</span>
          <span className={styles.optionLabel}>{c.label}</span>
          {c.value === currency && <Check size={13} className={styles.check} />}
        </button>
      ))}
    </div>,
    document.body
  ) : null;

  return (
    <div className={styles.wrapper}>
      {label && <label className={styles.label}>{label}</label>}

      <div className={[styles.inputRow, error ? styles.hasError : ''].join(' ')}>
        <button
          ref={btnRef}
          type="button"
          className={[styles.currencyBtn, open ? styles.open : ''].join(' ')}
          onClick={() => setOpen((p) => !p)}
        >
          <span className={styles.flag}>{selected.flag}</span>
          <span className={styles.currCode}>{selected.label}</span>
          <ChevronDown
            size={13}
            className={[styles.chevron, open ? styles.chevronUp : ''].join(' ')}
          />
        </button>

        <input
          type="number"
          step="0.01"
          min="0"
          className={styles.input}
          placeholder={placeholder}
          value={amount}
          onChange={(e) => onAmountChange(e.target.value)}
        />
      </div>

      {dropdown}

      {amountInPHP !== null && currency !== 'PHP' && amount && (
        <p className={styles.conversion}>
          ≈ ₱{Number(amountInPHP).toLocaleString('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </p>
      )}

      {error && <p className={styles.error}>{error}</p>}
      {hint && !error && <p className={styles.hint}>{hint}</p>}
    </div>
  );
};

export default CurrencyInput;
export { CURRENCIES };
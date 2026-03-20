import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import ReactDOM from 'react-dom';
import styles from './Select.module.css';

const Select = ({
  label,
  value,
  onChange,
  options = [],
  placeholder = 'Select...',
  error,
  hint,
  disabled = false,
}) => {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0 });
  const triggerRef = useRef(null);
  const dropdownRef = useRef(null);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    const handler = (e) => {
      if (
        triggerRef.current && !triggerRef.current.contains(e.target) &&
        dropdownRef.current && !dropdownRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const dropdownHeight = Math.min(options.length * 42, 280);
      const spaceBelow = window.innerHeight - rect.bottom;
      const top = spaceBelow >= dropdownHeight
        ? rect.bottom + window.scrollY + 4
        : rect.top + window.scrollY - dropdownHeight - 4;

      setPosition({
        top,
        left: rect.left + window.scrollX,
        width: rect.width,
      });
    }
  }, [open, options.length]);

  const handleSelect = (option) => {
    onChange(option.value);
    setOpen(false);
  };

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
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={[
            styles.option,
            option.value === value ? styles.optionActive : '',
          ].join(' ')}
          onClick={() => handleSelect(option)}
        >
          {option.icon && <span className={styles.optionIcon}>{option.icon}</span>}
          <span className={styles.optionLabel}>{option.label}</span>
          {option.sub && <span className={styles.optionSub}>{option.sub}</span>}
          {option.value === value && <Check size={14} className={styles.check} />}
        </button>
      ))}
    </div>,
    document.body
  ) : null;

  return (
    <div className={styles.wrapper}>
      {label && <label className={styles.label}>{label}</label>}

      <button
        ref={triggerRef}
        type="button"
        className={[
          styles.trigger,
          open ? styles.open : '',
          error ? styles.hasError : '',
          disabled ? styles.disabled : '',
        ].join(' ')}
        onClick={() => !disabled && setOpen((p) => !p)}
      >
        <span className={selected ? styles.selectedText : styles.placeholder}>
          {selected?.label || placeholder}
        </span>
        <ChevronDown
          size={16}
          className={[styles.chevron, open ? styles.chevronUp : ''].join(' ')}
        />
      </button>

      {dropdown}

      {error && <p className={styles.error}>{error}</p>}
      {hint && !error && <p className={styles.hint}>{hint}</p>}
    </div>
  );
};

export default Select;
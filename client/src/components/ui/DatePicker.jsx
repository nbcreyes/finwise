import { useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import ReactDOM from 'react-dom';
import styles from './DatePicker.module.css';

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];
const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];

const DatePicker = ({ label, value, onChange, error, hint, placeholder = 'Select date' }) => {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => value ? new Date(value) : new Date());
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0 });
  const triggerRef = useRef(null);
  const calendarRef = useRef(null);

  const selected = value ? new Date(value) : null;

  useEffect(() => {
    const handler = (e) => {
      if (
        triggerRef.current && !triggerRef.current.contains(e.target) &&
        calendarRef.current && !calendarRef.current.contains(e.target)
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
      const calendarHeight = 320;
      const spaceBelow = window.innerHeight - rect.bottom;
      const top = spaceBelow >= calendarHeight
        ? rect.bottom + window.scrollY + 4
        : rect.top + window.scrollY - calendarHeight - 4;

      setPosition({
        top,
        left: rect.left + window.scrollX,
        width: Math.max(rect.width, 280),
      });
    }
  }, [open]);

  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const handleDayClick = (day) => {
    const date = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
    onChange(date.toISOString().split('T')[0]);
    setOpen(false);
  };

  const isToday = (day) => {
    const today = new Date();
    return (
      day === today.getDate() &&
      viewDate.getMonth() === today.getMonth() &&
      viewDate.getFullYear() === today.getFullYear()
    );
  };

  const isSelected = (day) => {
    if (!selected) return false;
    return (
      day === selected.getDate() &&
      viewDate.getMonth() === selected.getMonth() &&
      viewDate.getFullYear() === selected.getFullYear()
    );
  };

  const formatDisplay = (dateStr) => {
    if (!dateStr) return null;
    return new Date(dateStr).toLocaleDateString('en-PH', {
      month: 'short', day: 'numeric', year: 'numeric',
    });
  };

  const daysInMonth = getDaysInMonth(viewDate.getFullYear(), viewDate.getMonth());
  const firstDay = getFirstDayOfMonth(viewDate.getFullYear(), viewDate.getMonth());
  const blanks = Array(firstDay).fill(null);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const calendar = open ? ReactDOM.createPortal(
    <div
      ref={calendarRef}
      className={styles.calendar}
      style={{
        position: 'absolute',
        top: position.top,
        left: position.left,
        width: position.width,
        zIndex: 9999,
      }}
    >
      <div className={styles.calHeader}>
        <button
          type="button"
          className={styles.navBtn}
          onClick={() => setViewDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
        >
          <ChevronLeft size={16} />
        </button>
        <span className={styles.monthYear}>
          {MONTHS[viewDate.getMonth()]} {viewDate.getFullYear()}
        </span>
        <button
          type="button"
          className={styles.navBtn}
          onClick={() => setViewDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className={styles.grid}>
        {DAYS.map((d) => (
          <span key={d} className={styles.dayLabel}>{d}</span>
        ))}
        {blanks.map((_, i) => <span key={`b${i}`} />)}
        {days.map((day) => (
          <button
            key={day}
            type="button"
            className={[
              styles.day,
              isSelected(day) ? styles.selected : '',
              isToday(day) && !isSelected(day) ? styles.today : '',
            ].join(' ')}
            onClick={() => handleDayClick(day)}
          >
            {day}
          </button>
        ))}
      </div>

      <div className={styles.calFooter}>
        <button
          type="button"
          className={styles.todayBtn}
          onClick={() => {
            const today = new Date().toISOString().split('T')[0];
            onChange(today);
            setOpen(false);
          }}
        >
          Today
        </button>
        {value && (
          <button
            type="button"
            className={styles.clearBtn}
            onClick={() => { onChange(''); setOpen(false); }}
          >
            Clear
          </button>
        )}
      </div>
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
        ].join(' ')}
        onClick={() => setOpen((p) => !p)}
      >
        <Calendar size={15} className={styles.calIcon} />
        <span className={value ? styles.selectedText : styles.placeholder}>
          {value ? formatDisplay(value) : placeholder}
        </span>
        <ChevronDown
          size={15}
          className={[styles.chevron, open ? styles.chevronUp : ''].join(' ')}
        />
      </button>

      {calendar}

      {error && <p className={styles.error}>{error}</p>}
      {hint && !error && <p className={styles.hint}>{hint}</p>}
    </div>
  );
};

export default DatePicker;
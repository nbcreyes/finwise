import styles from './Input.module.css';

const Input = ({
  label,
  error,
  hint,
  prefix,
  suffix,
  type = 'text',
  size = 'md',
  ...props
}) => {
  return (
    <div className={styles.wrapper}>
      {label && <label className={styles.label}>{label}</label>}
      <div className={[styles.inputWrapper, error ? styles.hasError : ''].join(' ')}>
        {prefix && <span className={styles.prefix}>{prefix}</span>}
        <input type={type} className={[styles.input, styles[size], prefix ? styles.hasPrefix : '', suffix ? styles.hasSuffix : ''].join(' ')} {...props} />
        {suffix && <span className={styles.suffix}>{suffix}</span>}
      </div>
      {error && <p className={styles.error}>{error}</p>}
      {hint && !error && <p className={styles.hint}>{hint}</p>}
    </div>
  );
};

export default Input;
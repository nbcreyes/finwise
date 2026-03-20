import { AlertTriangle, AlertCircle, Info, TrendingDown } from 'lucide-react';
import styles from './AlertsPanel.module.css';

const ICONS = {
  low_balance: AlertTriangle,
  forecast_critical: TrendingDown,
  forecast_warning: TrendingDown,
  anomaly: AlertCircle,
  default: Info,
};

const COLORS = {
  critical: 'var(--red)',
  high: 'var(--red)',
  medium: 'var(--yellow)',
  info: 'var(--accent)',
};

const AlertsPanel = ({ alerts = [] }) => {
  if (alerts.length === 0) return null;

  return (
    <div className={styles.wrapper}>
      {alerts.map((alert, i) => {
        const Icon = ICONS[alert.type] || ICONS.default;
        const color = COLORS[alert.severity] || COLORS.info;
        return (
          <div key={i} className={styles.alert} style={{ borderColor: color + '33', background: color + '0d' }}>
            <Icon size={16} style={{ color, flexShrink: 0 }} />
            <span className={styles.message}>{alert.message}</span>
          </div>
        );
      })}
    </div>
  );
};

export default AlertsPanel;
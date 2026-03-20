import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { formatDateShort, formatCurrency } from '../../utils/formatters';
import styles from './ForecastChart.module.css';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className={styles.tooltip}>
      <p className={styles.tooltipDate}>{formatDateShort(label)}</p>
      <p className={styles.tooltipValue}>{formatCurrency(payload[0].value)}</p>
    </div>
  );
};

const ForecastChart = ({ data = [], days = 30 }) => {
  const chartData = data.slice(0, days).filter((_, i) => i % Math.ceil(days / 20) === 0);

  return (
    <div className={styles.wrapper}>
      <ResponsiveContainer width="100%" height={160}>
        <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 4, bottom: 4 }}>
          <defs>
            <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4f6ef7" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#4f6ef7" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="date" tickFormatter={(v) => formatDateShort(v)} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
          <YAxis hide />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="projectedBalance" stroke="#4f6ef7" strokeWidth={2} fill="url(#balanceGrad)" dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ForecastChart;
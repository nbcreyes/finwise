import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboard } from '../store/slices/dashboardSlice';
import Layout from '../components/layout/Layout';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend,
} from 'recharts';
import { TrendingUp, TrendingDown, Minus, AlertCircle, Info } from 'lucide-react';
import { formatPHP, formatCompact } from '../utils/formatters';
import { SkeletonCard } from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import styles from './Insights.module.css';

const CATEGORY_COLORS = [
  '#4F6EF7', '#10B981', '#F59E0B', '#EF4444',
  '#A855F7', '#06B6D4', '#EC4899', '#F97316',
  '#84CC16', '#14B8A6',
];

const SEVERITY_COLORS = {
  high: 'var(--red)',
  medium: 'var(--yellow)',
  info: 'var(--accent)',
};

const DIRECTION_ICONS = {
  up: TrendingUp,
  down: TrendingDown,
  stable: Minus,
  new: Info,
};

const DIRECTION_COLORS = {
  up: 'var(--red)',
  down: 'var(--green)',
  stable: 'var(--text-muted)',
  new: 'var(--accent)',
};

const ChartTooltip = ({ active, payload, label, formatter }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className={styles.tooltip}>
      {label && <p className={styles.tooltipLabel}>{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className={styles.tooltipValue} style={{ color: p.color }}>
          {p.name && <span className={styles.tooltipName}>{p.name}: </span>}
          {formatter ? formatter(p.value) : formatPHP(p.value)}
        </p>
      ))}
    </div>
  );
};

const SectionHeader = ({ title, sub }) => (
  <div className={styles.panelHeader}>
    <p className={styles.panelTitle}>{title}</p>
    {sub && <p className={styles.panelSub}>{sub}</p>}
  </div>
);

const Insights = () => {
  const dispatch = useDispatch();
  const { data, loading } = useSelector((s) => s.dashboard);

  useEffect(() => { dispatch(fetchDashboard()); }, [dispatch]);

  const insights = data?.insights ?? [];
  const trends = data?.trends ?? [];
  const topCategories = data?.topCategories ?? [];
  const forecast90Data = data?.forecast?.forecast90?.data ?? [];
  const forecast30Data = data?.forecast?.forecast30?.data ?? [];

  const comparisonData = trends
    .filter((t) => t.previousPeriod > 0 || t.currentPeriod > 0)
    .slice(0, 7)
    .map((t) => ({
      name: t.category.length > 14 ? t.category.slice(0, 14) + '…' : t.category,
      'This month': t.currentPeriod,
      'Last month': t.previousPeriod,
    }));

  const pieData = topCategories.map((c, i) => ({
    name: c.category,
    value: c.total,
    color: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
  }));

  const hasData = topCategories.length > 0 || trends.length > 0;

  if (loading && !data) {
    return (
      <Layout title="Insights">
        <div className={styles.grid}>
          {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Insights">
      <div className={styles.grid}>

        {/* Actionable insights */}
        {insights.length > 0 && (
          <section className={styles.section}>
            <p className={styles.sectionTitle}>What needs your attention</p>
            <div className={styles.insightList}>
              {insights.map((ins, i) => (
                <div
                  key={i}
                  className={styles.insightCard}
                  style={{
                    borderColor:
                      ins.severity === 'high' ? 'rgba(239,68,68,0.25)'
                      : ins.severity === 'medium' ? 'rgba(245,158,11,0.25)'
                      : 'var(--border)',
                    background:
                      ins.severity === 'high' ? 'rgba(239,68,68,0.05)'
                      : ins.severity === 'medium' ? 'rgba(245,158,11,0.05)'
                      : 'var(--bg-surface)',
                  }}
                >
                  <AlertCircle
                    size={15}
                    style={{
                      color: SEVERITY_COLORS[ins.severity] || 'var(--accent)',
                      flexShrink: 0,
                      marginTop: 1,
                    }}
                  />
                  <div>
                    <p className={styles.insightMsg}>{ins.message}</p>
                    {ins.category && (
                      <span className={styles.insightCat}>{ins.category}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {!hasData && (
          <EmptyState
            type="insights"
            title="Not enough data yet"
            description="Add transactions across different categories over time and your spending insights will appear here."
          />
        )}

        {hasData && (
          <>
            {/* Pie + Trends */}
            <div className={styles.twoCol}>
              <div className={styles.panel}>
                <SectionHeader title="Spending Breakdown" sub="Last 30 days by category" />
                {pieData.length === 0 ? (
                  <EmptyState
                    type="insights"
                    title="No expense data"
                    description="Add expense transactions to see your breakdown."
                  />
                ) : (
                  <div className={styles.pieWrapper}>
                    <ResponsiveContainer width="100%" height={180}>
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={48}
                          outerRadius={80}
                          paddingAngle={2}
                          dataKey="value"
                          strokeWidth={0}
                        >
                          {pieData.map((entry, i) => (
                            <Cell key={i} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          content={({ active, payload }) => {
                            if (!active || !payload?.length) return null;
                            return (
                              <div className={styles.tooltip}>
                                <p className={styles.tooltipLabel}>{payload[0].name}</p>
                                <p className={styles.tooltipValue}>{formatPHP(payload[0].value)}</p>
                              </div>
                            );
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className={styles.legend}>
                      {pieData.map((entry, i) => (
                        <div key={i} className={styles.legendItem}>
                          <div className={styles.legendDot} style={{ background: entry.color }} />
                          <span className={styles.legendLabel}>{entry.name}</span>
                          <span className={styles.legendValue}>{formatCompact(entry.value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className={styles.panel}>
                <SectionHeader title="Month-over-Month" sub="Current vs previous 30 days" />
                {trends.length === 0 ? (
                  <EmptyState
                    type="insights"
                    title="Not enough data"
                    description="Trends appear after you have transactions across two months."
                  />
                ) : (
                  <div className={styles.trendList}>
                    {trends.slice(0, 8).map((t, i) => {
                      const Icon = DIRECTION_ICONS[t.direction] || Minus;
                      const color = DIRECTION_COLORS[t.direction];
                      return (
                        <div key={i} className={styles.trendRow}>
                          <Icon size={13} style={{ color, flexShrink: 0 }} />
                          <span className={styles.trendCat}>{t.category}</span>
                          <div className={styles.trendAmounts}>
                            <span className={styles.trendCurr}>{formatCompact(t.currentPeriod)}</span>
                            {t.changePercent !== null && (
                              <span className={styles.trendChange} style={{ color }}>
                                {t.changePercent > 0 ? '+' : ''}{t.changePercent}%
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Bar chart — category comparison */}
            {comparisonData.length > 0 && (
              <div className={styles.panel}>
                <SectionHeader title="Category Comparison" sub="This month vs last month" />
                <div className={styles.chartLegend}>
                  <span className={styles.chartLegendItem}>
                    <span className={styles.chartLegendDot} style={{ background: 'var(--accent)' }} />
                    This month
                  </span>
                  <span className={styles.chartLegendItem}>
                    <span className={styles.chartLegendDot} style={{ background: 'var(--bg-hover)' }} />
                    Last month
                  </span>
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart
                    data={comparisonData}
                    margin={{ top: 4, right: 4, left: 4, bottom: 4 }}
                    barGap={3}
                    barCategoryGap="30%"
                  >
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(v) => formatCompact(v)}
                      tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
                      axisLine={false}
                      tickLine={false}
                      width={56}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (!active || !payload?.length) return null;
                        return (
                          <div className={styles.tooltip}>
                            <p className={styles.tooltipLabel}>{label}</p>
                            {payload.map((p, i) => (
                              <div key={i} className={styles.tooltipRow}>
                                <span
                                  className={styles.tooltipDot}
                                  style={{ background: p.color }}
                                />
                                <span className={styles.tooltipName}>{p.name}:</span>
                                <span className={styles.tooltipValue}>{formatPHP(p.value)}</span>
                              </div>
                            ))}
                          </div>
                        );
                      }}
                    />
                    <Bar dataKey="Last month" fill="var(--bg-hover)" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="This month" fill="var(--accent)" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Forecast area chart */}
            {(forecast90Data.length > 0 || forecast30Data.length > 0) && (
              <div className={styles.panel}>
                <SectionHeader
                  title="Balance Projection"
                  sub={`${forecast90Data.length > 0 ? '90' : '30'}-day forecast based on current spending`}
                />
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart
                    data={forecast90Data.length > 0 ? forecast90Data : forecast30Data}
                    margin={{ top: 4, right: 4, left: 4, bottom: 4 }}
                  >
                    <defs>
                      <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4f6ef7" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="#4f6ef7" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="date"
                      tickFormatter={(v) => {
                        const d = new Date(v);
                        return `${d.toLocaleString('en', { month: 'short' })} ${d.getDate()}`;
                      }}
                      tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
                      axisLine={false}
                      tickLine={false}
                      interval="preserveStartEnd"
                      minTickGap={40}
                    />
                    <YAxis
                      tickFormatter={(v) => formatCompact(v)}
                      tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
                      axisLine={false}
                      tickLine={false}
                      width={64}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload;
                        return (
                          <div className={styles.tooltip}>
                            <p className={styles.tooltipLabel}>
                              {new Date(d.date).toLocaleDateString('en-PH', {
                                month: 'short', day: 'numeric', year: 'numeric',
                              })}
                            </p>
                            <p className={styles.tooltipValue}>{formatPHP(d.projectedBalance)}</p>
                            <p className={styles.tooltipSub}>
                              Daily net: {d.net >= 0 ? '+' : ''}{formatPHP(d.net)}
                            </p>
                          </div>
                        );
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="projectedBalance"
                      stroke="#4f6ef7"
                      strokeWidth={2}
                      fill="url(#forecastGrad)"
                      dot={false}
                      activeDot={{ r: 4, fill: '#4f6ef7', strokeWidth: 0 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Top categories ranked table */}
            {topCategories.length > 0 && (
              <div className={styles.panel}>
                <SectionHeader title="Top Spending Categories" sub="Last 30 days" />
                <div className={styles.categoryTable}>
                  {topCategories.map((cat, i) => {
                    const maxVal = topCategories[0].total;
                    const pct = (cat.total / maxVal) * 100;
                    return (
                      <div key={i} className={styles.categoryRow}>
                        <div className={styles.categoryRank}>{i + 1}</div>
                        <div className={styles.categoryInfo}>
                          <div className={styles.categoryNameRow}>
                            <span className={styles.categoryName}>{cat.category}</span>
                            <span className={styles.categoryAmount}>{formatPHP(cat.total)}</span>
                          </div>
                          <div className={styles.categoryBarWrap}>
                            <div className={styles.categoryBar}>
                              <div
                                className={styles.categoryBarFill}
                                style={{
                                  width: `${pct}%`,
                                  background: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
                                }}
                              />
                            </div>
                            <span className={styles.categoryCount}>
                              {cat.count} txn{cat.count !== 1 ? 's' : ''}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

      </div>
    </Layout>
  );
};

export default Insights;
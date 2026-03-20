import styles from './Skeleton.module.css';

export const Skeleton = ({ width, height, radius = 8, className = '' }) => (
  <div
    className={[styles.skeleton, className].join(' ')}
    style={{ width, height, borderRadius: radius }}
  />
);

export const SkeletonText = ({ lines = 1, className = '' }) => (
  <div className={[styles.textGroup, className].join(' ')}>
    {Array.from({ length: lines }).map((_, i) => (
      <div
        key={i}
        className={styles.skeleton}
        style={{
          height: 14,
          borderRadius: 6,
          width: i === lines - 1 && lines > 1 ? '60%' : '100%',
        }}
      />
    ))}
  </div>
);

export const SkeletonCard = ({ className = '' }) => (
  <div className={[styles.card, className].join(' ')}>
    <div className={styles.cardHeader}>
      <Skeleton width={36} height={36} radius={8} />
      <div className={styles.cardHeaderText}>
        <Skeleton width={120} height={12} radius={6} />
        <Skeleton width={80} height={10} radius={6} />
      </div>
    </div>
    <Skeleton width="100%" height={32} radius={6} />
    <Skeleton width="70%" height={12} radius={6} />
  </div>
);

export const SkeletonRow = ({ className = '' }) => (
  <div className={[styles.row, className].join(' ')}>
    <Skeleton width={8} height={8} radius={999} />
    <div className={styles.rowContent}>
      <Skeleton width="40%" height={13} radius={6} />
      <Skeleton width="25%" height={10} radius={6} />
    </div>
    <Skeleton width={80} height={13} radius={6} />
  </div>
);

export const DashboardSkeleton = () => (
  <div className={styles.dashSkeleton}>
    <Skeleton width="100%" height={180} radius={16} />
    <div className={styles.statsRow}>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className={styles.statCard}>
          <Skeleton width={80} height={10} radius={6} />
          <Skeleton width={120} height={28} radius={8} />
          <Skeleton width={60} height={10} radius={6} />
        </div>
      ))}
    </div>
    <div className={styles.twoCol}>
      <Skeleton width="100%" height={220} radius={16} />
      <Skeleton width="100%" height={220} radius={16} />
    </div>
    <div className={styles.twoCol}>
      <Skeleton width="100%" height={280} radius={16} />
      <Skeleton width="100%" height={280} radius={16} />
    </div>
  </div>
);
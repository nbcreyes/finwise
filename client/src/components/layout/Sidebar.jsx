import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, ArrowLeftRight, PieChart,
  Target, Zap, Lightbulb, Settings, TrendingUp, UserCircle,
} from 'lucide-react';
import styles from './Sidebar.module.css';

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/transactions', icon: ArrowLeftRight, label: 'Transactions' },
  { to: '/budgets', icon: PieChart, label: 'Budgets' },
  { to: '/goals', icon: Target, label: 'Goals' },
  { to: '/rules', icon: Zap, label: 'Rules' },
  { to: '/insights', icon: Lightbulb, label: 'Insights' },
];

const Sidebar = ({ onClose, mobileOpen }) => (
  <aside className={[styles.sidebar, mobileOpen ? styles.mobileOpen : ''].join(' ')}>
    <div className={styles.brand}>
      <TrendingUp size={22} className={styles.brandIcon} />
      <span className={styles.brandName}>FinWise</span>
    </div>

    <nav className={styles.nav}>
      {NAV.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          onClick={onClose}
          className={({ isActive }) =>
            [styles.link, isActive ? styles.active : ''].join(' ')
          }
        >
          <Icon size={18} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>

    <div className={styles.bottom}>
      <NavLink
        to="/profile"
        onClick={onClose}
        className={({ isActive }) =>
          [styles.link, isActive ? styles.active : ''].join(' ')
        }
      >
        <UserCircle size={18} />
        <span>Profile</span>
      </NavLink>
      <NavLink
        to="/settings"
        onClick={onClose}
        className={({ isActive }) =>
          [styles.link, isActive ? styles.active : ''].join(' ')
        }
      >
        <Settings size={18} />
        <span>Settings</span>
      </NavLink>
    </div>
  </aside>
);

export default Sidebar;
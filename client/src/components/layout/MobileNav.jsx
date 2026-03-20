import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, ArrowLeftRight, PieChart, Target, Lightbulb,
} from 'lucide-react';
import styles from './MobileNav.module.css';

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/transactions', icon: ArrowLeftRight, label: 'Transactions' },
  { to: '/budgets', icon: PieChart, label: 'Budgets' },
  { to: '/goals', icon: Target, label: 'Goals' },
  { to: '/insights', icon: Lightbulb, label: 'Insights' },
];

const MobileNav = () => (
  <nav className={styles.nav}>
    {NAV.map(({ to, icon: Icon, label }) => (
      <NavLink
        key={to}
        to={to}
        end={to === '/'}
        className={({ isActive }) =>
          [styles.link, isActive ? styles.active : ''].join(' ')
        }
      >
        <Icon size={20} />
        <span>{label}</span>
      </NavLink>
    ))}
  </nav>
);

export default MobileNav;
import { useSelector, useDispatch } from 'react-redux';
import { LogOut, Menu } from 'lucide-react';
import { logout } from '../../store/slices/authSlice';
import NotificationPanel from '../notifications/NotificationPanel';
import styles from './Header.module.css';

const Header = ({ title, onMenuClick }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <button className={styles.menuBtn} onClick={onMenuClick}>
          <Menu size={20} />
        </button>
        <h1 className={styles.title}>{title}</h1>
      </div>

      <div className={styles.right}>
        <NotificationPanel />

        <div className={styles.user}>
          <div className={styles.avatar}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <span className={styles.name}>{user?.name}</span>
        </div>

        <button className={styles.logout} onClick={() => dispatch(logout())}>
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
};

export default Header;
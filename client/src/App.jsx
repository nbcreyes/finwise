import { useEffect, useState, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMe } from './store/slices/authSlice';
import { fetchDashboard } from './store/slices/dashboardSlice';
import Onboarding from './components/onboarding/Onboarding';

// Eagerly loaded — critical path
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';

// Lazily loaded — loaded only when navigated to
const Transactions = lazy(() => import('./pages/Transactions'));
const Budgets = lazy(() => import('./pages/Budgets'));
const Goals = lazy(() => import('./pages/Goals'));
const Rules = lazy(() => import('./pages/Rules'));
const Insights = lazy(() => import('./pages/Insights'));
const Settings = lazy(() => import('./pages/Settings'));
const Profile = lazy(() => import('./pages/Profile'));

const PageLoader = () => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    background: 'var(--bg-base)',
    color: 'var(--text-muted)',
    fontSize: '13px',
    fontFamily: 'var(--font-body)',
  }}>
    Loading...
  </div>
);

const PrivateRoute = ({ children }) => {
  const { token } = useSelector((s) => s.auth);
  return token ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const { token } = useSelector((s) => s.auth);
  return !token ? children : <Navigate to="/" replace />;
};

const App = () => {
  const dispatch = useDispatch();
  const { token, user } = useSelector((s) => s.auth);
  const { data: dashData } = useSelector((s) => s.dashboard);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    if (token) dispatch(fetchMe());
  }, [token, dispatch]);

  useEffect(() => {
    if (token && user) {
      dispatch(fetchDashboard()).then((res) => {
        const accounts = res?.payload?.accounts ?? [];
        const seen = localStorage.getItem('finwise_onboarded');
        if (accounts.length === 0 && !seen) {
          setShowOnboarding(true);
        }
      });
    }
  }, [token, user]);

  const handleOnboardingComplete = () => {
    localStorage.setItem('finwise_onboarded', 'true');
    setShowOnboarding(false);
    dispatch(fetchDashboard());
  };

  return (
    <BrowserRouter>
      {showOnboarding && (
        <Onboarding
          onComplete={handleOnboardingComplete}
          rates={dashData?.rates || {}}
        />
      )}

      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/transactions" element={<PrivateRoute><Transactions /></PrivateRoute>} />
          <Route path="/budgets" element={<PrivateRoute><Budgets /></PrivateRoute>} />
          <Route path="/goals" element={<PrivateRoute><Goals /></PrivateRoute>} />
          <Route path="/rules" element={<PrivateRoute><Rules /></PrivateRoute>} />
          <Route path="/insights" element={<PrivateRoute><Insights /></PrivateRoute>} />
          <Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;
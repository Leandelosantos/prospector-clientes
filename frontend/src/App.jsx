import { Navigate, Route, Routes } from 'react-router-dom';
import { useEffect } from 'react';
import { ROUTES } from './constants/routes';
import { ROLES } from './constants/roles';
import { useAuthContext } from './context/AuthContext';
import { setAccessToken, setAuthCallbacks } from './api/axiosInstance';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProspectsPage from './pages/ProspectsPage';
import SearchPage from './pages/SearchPage';
import SettingsPage from './pages/SettingsPage';
import PrivateRoute from './components/common/PrivateRoute';

const App = () => {
  const { accessToken, refreshToken, logout } = useAuthContext();

  useEffect(() => {
    setAccessToken(accessToken);
  }, [accessToken]);

  useEffect(() => {
    setAuthCallbacks({ onRefresh: refreshToken, onLogout: logout });
  }, [refreshToken, logout]);

  return (
    <Routes>
      <Route path={ROUTES.LOGIN} element={<LoginPage />} />
      <Route
        path={ROUTES.DASHBOARD}
        element={
          <PrivateRoute>
            <DashboardPage />
          </PrivateRoute>
        }
      />
      <Route
        path={ROUTES.PROSPECTS}
        element={
          <PrivateRoute>
            <ProspectsPage />
          </PrivateRoute>
        }
      />
      <Route
        path={ROUTES.SEARCH}
        element={
          <PrivateRoute>
            <SearchPage />
          </PrivateRoute>
        }
      />
      <Route
        path={ROUTES.SETTINGS}
        element={
          <PrivateRoute requiredRole={ROLES.ADMIN}>
            <SettingsPage />
          </PrivateRoute>
        }
      />
      <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
    </Routes>
  );
};

export default App;

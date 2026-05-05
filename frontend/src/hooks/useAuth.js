import { useCallback } from 'react';
import { useAuthContext } from '../context/AuthContext';

const useAuth = () => {
  const { user, accessToken, isAuthenticated, isLoading, login, logout, refreshToken } =
    useAuthContext();

  const handleLogin = useCallback(
    async (email, password) => {
      await login(email, password);
    },
    [login]
  );

  const handleLogout = useCallback(async () => {
    await logout();
  }, [logout]);

  return { user, accessToken, isAuthenticated, isLoading, login: handleLogin, logout: handleLogout, refreshToken };
};

export default useAuth;

import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { authApi } from '../api/auth.api';

const AuthContext = createContext(null);

const initialState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: true,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case 'SET_AUTH':
      return {
        ...state,
        user: action.payload.user,
        accessToken: action.payload.accessToken,
        isAuthenticated: true,
        isLoading: false,
      };
    case 'SET_TOKEN':
      return { ...state, accessToken: action.payload.accessToken };
    case 'CLEAR_AUTH':
      return { ...initialState, isLoading: false };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const login = useCallback(async (email, password) => {
    const { accessToken, user } = await authApi.login(email, password);
    dispatch({ type: 'SET_AUTH', payload: { accessToken, user } });
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      dispatch({ type: 'CLEAR_AUTH' });
    }
  }, []);

  const refreshToken = useCallback(async () => {
    try {
      const { accessToken } = await authApi.refresh();
      dispatch({ type: 'SET_TOKEN', payload: { accessToken } });
      return accessToken;
    } catch {
      dispatch({ type: 'CLEAR_AUTH' });
      return null;
    }
  }, []);

  // Intento silencioso de refresh al montar: el usuario puede tener cookie activa
  useEffect(() => {
    const attemptSilentRefresh = async () => {
      try {
        const { accessToken } = await authApi.refresh();
        const user = await authApi.me(accessToken);
        dispatch({ type: 'SET_AUTH', payload: { accessToken, user } });
      } catch {
        dispatch({ type: 'CLEAR_AUTH' });
      }
    };

    attemptSilentRefresh();
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, refreshToken }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuthContext debe usarse dentro de AuthProvider');
  return context;
};

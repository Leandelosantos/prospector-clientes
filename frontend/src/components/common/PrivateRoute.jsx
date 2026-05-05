import { Navigate } from 'react-router-dom';
import { useAuthContext } from '../../context/AuthContext';
import { ROUTES } from '../../constants/routes';
import LoadingSpinner from './LoadingSpinner';

const PrivateRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, isLoading, user } = useAuthContext();

  if (isLoading) return <LoadingSpinner />;

  if (!isAuthenticated) return <Navigate to={ROUTES.LOGIN} replace />;

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return children;
};

export default PrivateRoute;

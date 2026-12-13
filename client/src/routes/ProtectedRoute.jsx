import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

const ProtectedRoute = () => {
  const { isAuthenticated, isInitialized, token } = useSelector((state) => state.auth);

  // Still initializing, show nothing (App.jsx handles the loading)
  if (!isInitialized && token) return null;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;

import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// ProtectedRoute: wrap pages that need a login. Pass role="admin" for admin pages.
function ProtectedRoute({ role }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (role && user.role !== role) {
    return <Navigate to="/stations" replace />;
  }
  return <Outlet />;
}

export default ProtectedRoute;
import { jwtDecode } from 'jwt-decode';
import { Navigate } from 'react-router-dom';

function AdminRoute({ children }) {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  let payload;
  try {
    payload = jwtDecode(token);
  } catch {
    return <Navigate to="/login" replace />;
  }

  if (typeof payload.exp !== 'number') {
    return <Navigate to="/login" replace />;
  }

  if (payload.role !== 'admin') {
    return <Navigate to="/stations" replace />;
  }

  return children;
}

export default AdminRoute;

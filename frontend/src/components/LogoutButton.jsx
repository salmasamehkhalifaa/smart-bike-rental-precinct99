import { useAuth } from '../context/AuthContext.jsx';

// LogoutButton: shown in the header while someone is logged in.
function LogoutButton() {
  const { logout } = useAuth();

  return (
    <button type="button" className="logout-btn" onClick={logout}>
      Logout
    </button>
  );
}

export default LogoutButton;
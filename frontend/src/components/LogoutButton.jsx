import { useAuth } from '../context/useAuth.js';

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
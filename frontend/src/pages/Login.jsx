import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth.js';

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const notice = location.state?.message;

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // handleSubmit: validate, call login, then go to the page the user wanted.
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!identifier.trim() || !password) {
      setError('Enter your email or phone number and your password.');
      return;
    }
    if (!navigator.onLine) {
      setError('You are offline. Login needs an internet connection.');
      return;
    }

    setLoading(true);
    try {
      const user = await login(identifier.trim(), password);
      const fallback = user.role === 'admin' ? '/admin/stats' : '/stations';
      // Go back to the wanted page only if it belongs to this role, because
      // an admin can log in right after a rider has logged out.
      const wanted = location.state?.from?.pathname;
      const fitsRole = wanted?.startsWith('/admin') === (user.role === 'admin');
      navigate(fitsRole ? wanted : fallback, { replace: true });
    } catch (err) {
      const status = err.response?.status;
      if (status === 403) {
        // Password was right but the email is not verified yet.
        const email = identifier.includes('@') ? identifier.trim() : '';
        navigate('/verify-email', { state: { email } });
        return;
      }
      if (!err.response) {
        setError('Cannot reach the server. Check your internet connection.');
      } else if (status === 401) {
        setError('Wrong email, phone number or password.');
      } else {
        setError(err.response.data?.error || 'Something went wrong. Try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card auth-card">
      <div className="auth-logo" aria-hidden="true">SB</div>
      <h1>Sign in</h1>
      {notice && <p className="auth-success">{notice}</p>}
      <form className="auth-form" onSubmit={handleSubmit}>
        <label>
          Email or phone number
          <input
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            autoComplete="username"
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </label>
        {error && <p className="auth-error">{error}</p>}
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
      <p className="auth-links">
        <Link to="/register">Create account</Link>
      </p>
    </div>
  );
}

export default Login;
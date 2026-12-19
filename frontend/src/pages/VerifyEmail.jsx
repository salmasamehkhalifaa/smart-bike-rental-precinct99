import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../api/client.js';

const RESEND_SECONDS = 30;

// messageFrom: turn an Axios error into text the rider can read.
function messageFrom(err) {
  if (!err.response) return 'Cannot reach the server. Check your internet connection.';
  return err.response.data?.error || 'Something went wrong. Try again.';
}

function VerifyEmail() {
  const navigate = useNavigate();
  const location = useLocation();

  // Message from the backend after registering (it says if the email could not be sent).
  const deliveryMessage = location.state?.message || '';

  const [email, setEmail] = useState(location.state?.email || '');
  const [code, setCode] = useState('');
  const [devCode, setDevCode] = useState(location.state?.devCode || '');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // Count the resend button down, one second at a time.
  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  // handleVerify: send the code; on success go to the login page.
  async function handleVerify(e) {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!email.trim() || !/^\d{6}$/.test(code.trim())) {
      setError('Enter your email and the 6-digit code.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/verify-email', { email: email.trim(), code: code.trim() });
      navigate('/login', {
        replace: true,
        state: { message: 'Email verified. You can sign in now.' },
      });
    } catch (err) {
      if (err.response?.status === 409) {
        navigate('/login', {
          replace: true,
          state: { message: 'This email is already verified. Please sign in.' },
        });
        return;
      }
      setError(messageFrom(err));
    } finally {
      setLoading(false);
    }
  }

  // handleResend: ask the backend for a new code. The button stays disabled
  // while the request is running and for 30 seconds afterwards.
  async function handleResend() {
    if (resending) return;
    setError('');
    setInfo('');
    if (!email.trim()) {
      setError('Enter your email first.');
      return;
    }

    setResending(true);
    try {
      const { data } = await api.post('/auth/resend-code', { email: email.trim() });
      setInfo(data.message);
      if (data.verification_code) setDevCode(data.verification_code);
      setCooldown(RESEND_SECONDS);
    } catch (err) {
      setError(messageFrom(err));
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="card auth-card">
      <div className="auth-logo" aria-hidden="true">SB</div>
      <h1>Verify your email</h1>
      <p>Enter the 6-digit code for your GIU email. Codes expire after 10 minutes.</p>
      {deliveryMessage && <p className="auth-hint">{deliveryMessage}</p>}
      {devCode && (
        <p className="auth-hint">
          Dev mode: your code is <strong>{devCode}</strong>
        </p>
      )}
      <form className="auth-form" onSubmit={handleVerify}>
        <label>
          GIU email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </label>
        <label>
          Verification code
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoComplete="one-time-code"
          />
        </label>
        {error && <p className="auth-error">{error}</p>}
        {info && <p className="auth-success">{info}</p>}
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? 'Verifying...' : 'Verify'}
        </button>
        <button
          className="btn-secondary"
          type="button"
          onClick={handleResend}
          disabled={resending || cooldown > 0}
        >
          {resending ? 'Sending...' : cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
        </button>
      </form>
      <p className="auth-links">
        <Link to="/login">Back to sign in</Link>
      </p>
    </div>
  );
}

export default VerifyEmail;
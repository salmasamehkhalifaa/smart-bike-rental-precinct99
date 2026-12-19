import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/client.js';
import QrScanner from '../components/QrScanner.jsx';
import { useOnline } from '../hooks/useOnline.js';
import '../styles/ride.css';

function unlockError(error) {
  if (!error.response) return 'Cannot reach the server. Check your connection and try again.';
  if (error.response.status === 403) return 'Only riders can unlock a bike.';
  return error.response.data?.error || 'The bike could not be unlocked. Try again.';
}

// Unlock page: scan or type the bike's QR code, then POST /bikes/:id/unlock.
function Unlock() {
  const { bikeId } = useParams();
  const navigate = useNavigate();
  const online = useOnline();
  const [scanning, setScanning] = useState(false);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [hasActiveRide, setHasActiveRide] = useState(false);

  async function unlock(qrCode) {
    if (busy) return;
    if (!navigator.onLine) {
      setError('You are offline. Unlocking a bike needs internet.');
      return;
    }
    if (!qrCode.trim()) {
      setError('Scan the QR code or type it first.');
      return;
    }

    setBusy(true);
    setError('');
    setHasActiveRide(false);
    try {
      await api.post(`/bikes/${encodeURIComponent(bikeId)}/unlock`, {
        qr_code: qrCode.trim(),
      });
      navigate('/ride', { replace: true });
    } catch (err) {
      const message = unlockError(err);
      setError(message);
      setHasActiveRide(message.includes('active rental'));
      setBusy(false);
    }
  }

  function handleScan(text) {
    setScanning(false);
    setCode(text);
    unlock(text);
  }

  function handleSubmit(event) {
    event.preventDefault();
    unlock(code);
  }

  return (
    <section className="ride-page">
      <p className="ride-eyebrow">Bike #{bikeId}</p>
      <h1>Unlock bike</h1>
      <p className="ride-intro">Scan the QR code on the bike to start your ride.</p>

      {!online && (
        <p className="ride-error" role="alert">
          You are offline. Unlocking a bike needs internet.
        </p>
      )}

      <div className="card">
        {scanning ? (
          <>
            <QrScanner onScan={handleScan} />
            <button type="button" className="btn-secondary ride-wide" onClick={() => setScanning(false)}>
              Stop camera
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn-primary ride-wide"
            disabled={busy || !online}
            onClick={() => {
              setError('');
              setScanning(true);
            }}
          >
            Scan bike QR code
          </button>
        )}

        <p className="ride-or">or</p>

        <form className="ride-form" onSubmit={handleSubmit}>
          <label htmlFor="bike-code">Enter code</label>
          <input
            id="bike-code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            maxLength={100}
            autoComplete="off"
            autoCapitalize="characters"
            placeholder="For example DEMO-BIKE-001"
          />
          <button type="submit" className="btn-secondary ride-wide" disabled={busy || !online}>
            {busy ? 'Unlocking…' : 'Unlock bike'}
          </button>
        </form>

        {error && <p className="ride-error" role="alert">{error}</p>}
        {hasActiveRide && <Link to="/ride">Go to your active ride</Link>}
      </div>

      <Link to="/bikes">Choose another bike</Link>
    </section>
  );
}

export default Unlock;

import { useEffect, useState } from 'react';
import api from '../api/client.js';
import QrScanner from './QrScanner.jsx';
import { useOnline } from '../hooks/useOnline.js';

// EndRide: choose the return station (scan its QR code or pick it from the list),
// then POST /rentals/:id/end.
// The API identifies the station by its QR code, so that is the value we send.
function EndRide({ rentalId, onEnded }) {
  const online = useOnline();
  const [stations, setStations] = useState([]);
  const [stationQr, setStationQr] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    api.get('/stations', { signal: controller.signal })
      .then(({ data }) => setStations(data))
      .catch(() => {
        if (!controller.signal.aborted) setError('Stations could not be loaded. Refresh the page.');
      });
    return () => controller.abort();
  }, []);

  const selectedStation = stations.find((station) => station.qr_code === stationQr);

  // Called once by QrScanner with the text inside the QR code.
  // It only selects the station; the rider still presses "End ride".
  function handleScan(text) {
    setScanning(false);
    const code = text.trim().toUpperCase();
    const station = stations.find((s) => s.qr_code?.toUpperCase() === code);
    if (station) {
      setStationQr(station.qr_code);
      setScanError('');
    } else {
      setScanError('This is not a station QR code.');
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!navigator.onLine) {
      setError('You are offline. Ending a ride needs internet.');
      return;
    }

    setScanning(false);
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post(`/rentals/${rentalId}/end`, { station_qr_code: stationQr });
      onEnded(data.rental);
    } catch (err) {
      setError(err.response?.data?.error || 'The ride could not be ended. Check your connection.');
      setBusy(false);
    }
  }

  return (
    <form className="card ride-form" onSubmit={handleSubmit}>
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
          className="btn-secondary ride-wide"
          disabled={busy || stations.length === 0}
          onClick={() => {
            setScanError('');
            setScanning(true);
          }}
        >
          Scan station QR code
        </button>
      )}
      {scanError && <p className="ride-error" role="alert">{scanError}</p>}

      <p className="ride-or">or</p>

      <label htmlFor="return-station">Return station</label>
      <select
        id="return-station"
        required
        value={stationQr}
        disabled={busy}
        onChange={(event) => {
          setStationQr(event.target.value);
          setScanError('');
        }}
      >
        <option value="">Select a station</option>
        {stations.map((station) => (
          <option key={station.station_id} value={station.qr_code}>{station.station_name}</option>
        ))}
      </select>
      {selectedStation && <p role="status">Returning to {selectedStation.station_name}.</p>}

      <button type="submit" className="btn-primary ride-wide" disabled={busy || !online || !stationQr}>
        {busy ? 'Ending ride…' : 'End ride'}
      </button>
      {!online && <p className="ride-error" role="alert">You are offline. Ending a ride needs internet.</p>}
      {error && <p className="ride-error" role="alert">{error}</p>}
    </form>
  );
}

export default EndRide;

import { useEffect, useState } from 'react';
import api from '../api/client.js';
import { useOnline } from '../hooks/useOnline.js';

// EndRide: choose the return station, then POST /rentals/:id/end.
// The API identifies the station by its QR code, so that is the value we send.
function EndRide({ rentalId, onEnded }) {
  const online = useOnline();
  const [stations, setStations] = useState([]);
  const [stationQr, setStationQr] = useState('');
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

  async function handleSubmit(event) {
    event.preventDefault();
    if (!navigator.onLine) {
      setError('You are offline. Ending a ride needs internet.');
      return;
    }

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
      <label htmlFor="return-station">Return station</label>
      <select
        id="return-station"
        required
        value={stationQr}
        disabled={busy}
        onChange={(event) => setStationQr(event.target.value)}
      >
        <option value="">Select a station</option>
        {stations.map((station) => (
          <option key={station.station_id} value={station.qr_code}>{station.station_name}</option>
        ))}
      </select>
      <button type="submit" className="btn-primary ride-wide" disabled={busy || !online || !stationQr}>
        {busy ? 'Ending ride…' : 'End ride'}
      </button>
      {!online && <p className="ride-error" role="alert">You are offline. Ending a ride needs internet.</p>}
      {error && <p className="ride-error" role="alert">{error}</p>}
    </form>
  );
}

export default EndRide;

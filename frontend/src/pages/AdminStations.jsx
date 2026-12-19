import { useEffect, useState } from 'react';
import api from '../api/client.js';
import './AdminStations.css';

const emptyForm = {
  station_name: '',
  qr_code: '',
  latitude: '',
  longitude: '',
  zone_id: '',
  capacity: '',
};

function errorMessage(error, fallback) {
  return error.response?.data?.error || error.message || fallback;
}

function AdminStations() {
  const [stations, setStations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadStations() {
      setIsLoading(true);
      setLoadError('');

      try {
        const { data } = await api.get('/stations', {
          signal: controller.signal,
        });

        if (!Array.isArray(data)) {
          throw new Error('The server returned an invalid stations response.');
        }

        setStations(data);
      } catch (error) {
        if (error.code !== 'ERR_CANCELED') {
          setLoadError(
            errorMessage(error, 'Unable to load stations. Please try again.')
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadStations();

    return () => controller.abort();
  }, [refreshKey]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');
    setSuccessMessage('');
    setIsSubmitting(true);

    const capacity =
      form.capacity.trim() === '' ? null : Number(form.capacity);
    const station = {
      station_name: form.station_name.trim(),
      qr_code: form.qr_code.trim(),
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      zone_id: Number(form.zone_id),
      capacity,
    };

    try {
      const { data } = await api.post('/stations', station);
      setForm({ ...emptyForm });
      setSuccessMessage(`Created ${data.station_name} (station ${data.station_id}).`);
      setRefreshKey((key) => key + 1);
    } catch (error) {
      setSubmitError(
        errorMessage(error, 'Unable to create the station. Please try again.')
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="admin-stations" aria-labelledby="admin-stations-title">
      <header className="admin-stations-heading">
        <div>
          <p className="admin-stations-eyebrow">Administration</p>
          <h1 id="admin-stations-title">Station management</h1>
          <p>Review stations and register a new station in an existing zone.</p>
        </div>
        <span className="admin-stations-count">
          {stations.length} {stations.length === 1 ? 'station' : 'stations'}
        </span>
      </header>

      <div className="admin-stations-grid">
        <section
          className="admin-stations-panel admin-stations-form-panel"
          aria-labelledby="create-station-title"
        >
          <div className="admin-panel-heading">
            <span className="admin-panel-step">01</span>
            <div>
              <h2 id="create-station-title">Add a station</h2>
              <p>Enter the station details and its map coordinates.</p>
            </div>
          </div>

          {submitError && (
            <p className="admin-form-message is-error" role="alert">
              {submitError}
            </p>
          )}
          {successMessage && (
            <p className="admin-form-message is-success" role="status">
              {successMessage}
            </p>
          )}

          <form className="admin-station-form" onSubmit={handleSubmit}>
            <label>
              Station name
              <input
                name="station_name"
                value={form.station_name}
                onChange={updateField}
                maxLength={100}
                required
              />
            </label>

            <label>
              Station QR code
              <input
                name="qr_code"
                value={form.qr_code}
                onChange={updateField}
                maxLength={100}
                pattern="([A-Za-z0-9]|-|_){1,100}"
                title="Use 1–100 letters, numbers, hyphens, or underscores."
                required
              />
              <span className="admin-field-hint">
                Use a unique value containing letters, numbers, “-” or “_”.
              </span>
            </label>

            <div className="admin-form-row">
              <label>
                Latitude
                <input
                  name="latitude"
                  type="number"
                  value={form.latitude}
                  onChange={updateField}
                  min="-90"
                  max="90"
                  step="any"
                  required
                />
              </label>
              <label>
                Longitude
                <input
                  name="longitude"
                  type="number"
                  value={form.longitude}
                  onChange={updateField}
                  min="-180"
                  max="180"
                  step="any"
                  required
                />
              </label>
            </div>

            <div className="admin-form-row">
              <label>
                Zone ID
                <input
                  name="zone_id"
                  type="number"
                  value={form.zone_id}
                  onChange={updateField}
                  min="1"
                  max={Number.MAX_SAFE_INTEGER}
                  step="1"
                  required
                />
                <span className="admin-field-hint">
                  Must match an existing zone. The API does not provide a zone list.
                </span>
              </label>
              <label>
                Capacity
                <input
                  name="capacity"
                  type="number"
                  value={form.capacity}
                  onChange={updateField}
                  min="1"
                  max="2147483647"
                  step="1"
                  placeholder="Optional"
                />
                <span className="admin-field-hint">Maximum bike slots.</span>
              </label>
            </div>

            <button
              className="admin-station-submit"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating station…' : 'Create station'}
            </button>
          </form>
        </section>

        <section
          className="admin-stations-panel"
          aria-labelledby="station-list-title"
        >
          <div className="admin-panel-heading admin-list-heading">
            <span className="admin-panel-step">02</span>
            <div>
              <h2 id="station-list-title">Existing stations</h2>
              <p>Live availability and configured capacity.</p>
            </div>
          </div>

          {loadError && (
            <p className="admin-form-message is-error" role="alert">
              {loadError}
            </p>
          )}

          {isLoading ? (
            <p className="admin-stations-empty" role="status">
              Loading stations…
            </p>
          ) : loadError ? (
            <p className="admin-stations-empty">
              Station data could not be loaded.
            </p>
          ) : stations.length === 0 ? (
            <p className="admin-stations-empty">
              No stations have been created yet.
            </p>
          ) : (
            <ul className="admin-station-list">
              {stations.map((station) => (
                <li className="admin-station-card" key={station.station_id}>
                  <div className="admin-station-card-heading">
                    <div>
                      <h3>{station.station_name}</h3>
                      <p>
                        Station {station.station_id} · Zone {station.zone_id}
                      </p>
                    </div>
                    <span className="admin-station-available">
                      {Number(station.available_bikes) || 0} available
                    </span>
                  </div>
                  <div className="admin-station-card-details">
                    <span>
                      Capacity:{' '}
                      {station.capacity === null
                        ? 'Not set'
                        : `${station.capacity} bike slots`}
                    </span>
                    <span>
                      {Number(station.latitude).toFixed(5)},{' '}
                      {Number(station.longitude).toFixed(5)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </section>
  );
}

export default AdminStations;


import { useEffect, useState } from 'react';
import api from '../../api/client';
import '../Bikes.css';

const statuses = ['available', 'reserved', 'rented', 'maintenance'];

const initialForm = {
  battery_level: '100',
  zone_id: '',
  current_station_id: ''
};

async function getBikes() {
  const response = await api.get('/bikes');
  const data = response.data;
  const list = Array.isArray(data) ? data : data?.bikes;

  if (!Array.isArray(list)) {
    throw new Error('Invalid bike list response');
  }

  return list;
}

export default function AdminBikes() {
  const [bikes, setBikes] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [statusDrafts, setStatusDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    getBikes()
      .then(setBikes)
      .catch(() => setError('Failed to load bikes.'))
      .finally(() => setLoading(false));
  }, []);

  function showError(err, fallback) {
    if (err.response?.status === 403) {
      setError('Administrator access is required.');
    } else {
      const message = err.response?.data?.error;
      setError(typeof message === 'string' ? message : fallback);
    }
  }

  async function refreshBikes() {
    try {
      setBikes(await getBikes());
    } catch {
      setError('Change saved, but the list could not be refreshed.');
    }
  }

  async function addBike(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        battery_level: Number(form.battery_level),
        zone_id: Number(form.zone_id)
      };

      if (form.current_station_id !== '') {
        payload.current_station_id =
          Number(form.current_station_id);
      }

      await api.post('/bikes', payload);

      setSuccess('Bike added successfully.');
      setForm(initialForm);
      await refreshBikes();
    } catch (err) {
      showError(err, 'Failed to add bike.');
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(bikeId, newStatus) {
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await api.patch(`/bikes/${bikeId}/status`, {
        bike_status: newStatus
      });

      setSuccess('Bike status updated successfully.');

      setStatusDrafts((previous) => {
        const next = { ...previous };
        delete next[bikeId];
        return next;
      });

      await refreshBikes();
    } catch (err) {
      showError(err, 'Failed to update bike status.');
    } finally {
      setSaving(false);
    }
  }

  return (
   <section className="bikes-page">
  <h1>Admin - Bike Management</h1> 
  
      <h2>Add a New Bike</h2>

      <form onSubmit={addBike}>
        <div>
          <label htmlFor="battery">Battery level (%)</label>
          <input
            id="battery"
            type="number"
            min="0"
            max="100"
            step="1"
            required
            value={form.battery_level}
            onChange={(e) =>
              setForm({ ...form, battery_level: e.target.value })
            }
          />
        </div>

        <div>
          <label htmlFor="zone">Zone ID</label>
          <input
            id="zone"
            type="number"
            min="1"
            step="1"
            required
            value={form.zone_id}
            onChange={(e) =>
              setForm({ ...form, zone_id: e.target.value })
            }
          />
        </div>

        <div>
          <label htmlFor="station">Station ID (optional)</label>
          <input
            id="station"
            type="number"
            min="1"
            step="1"
            value={form.current_station_id}
            onChange={(e) =>
              setForm({
                ...form,
                current_station_id: e.target.value
              })
            }
          />
        </div>

        <button type="submit" disabled={saving}>
          Add Bike
        </button>
      </form>

      {error && <p role="alert">{error}</p>}
      {success && <p role="status">{success}</p>}

      <h2>Manage Existing Bikes</h2>

      {loading && <p>Loading bikes...</p>}

      {!loading && !error && bikes.length === 0 && (
        <p>No bikes found.</p>
      )}

      {bikes.map((bike) => {
        const newStatus =
          statusDrafts[bike.bike_id] ?? bike.bike_status;

        return (
          <article key={bike.bike_id}>
            <h3>Bike #{bike.bike_id}</h3>
            <p>Battery: {bike.battery_level}%</p>
            <p>Current status: {bike.bike_status}</p>

            <select
              aria-label={`Status for bike ${bike.bike_id}`}
              value={newStatus}
              onChange={(e) =>
                setStatusDrafts({
                  ...statusDrafts,
                  [bike.bike_id]: e.target.value
                })
              }
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={saving || newStatus === bike.bike_status}
              onClick={() =>
                updateStatus(bike.bike_id, newStatus)
              }
            >
              Save Status
            </button>

            <hr />
          </article>
        );
      })}
    </section>
  );
}

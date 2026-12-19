import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import './Bikes.css';

function BikeQr({ bikeId }) {
  const [qrUrl, setQrUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let imageUrl;

    async function fetchQr() {
      try {
        const response = await api.get(`/bikes/${bikeId}/qr`, {
          responseType: 'blob',
          signal: controller.signal
        });

        if (controller.signal.aborted) return;

        if (!response.data.type.startsWith('image/')) {
          throw new Error('Invalid QR image');
        }

        imageUrl = URL.createObjectURL(response.data);
        setQrUrl(imageUrl);
      } catch {
        if (!controller.signal.aborted) {
          setError('Failed to load QR code.');
        }
      }
    }

    fetchQr();

    return () => {
      controller.abort();
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    };
  }, [bikeId]);

  if (error) return <p>{error}</p>;
  if (!qrUrl) return <p>Loading QR code...</p>;

  return (
    <img
      src={qrUrl}
      alt={`QR code for bike ${bikeId}`}
      width="180"
      height="180"
    />
  );
}

export default function Bikes() {
  const navigate = useNavigate();

  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedBike, setSelectedBike] = useState(null);

  useEffect(() => {
    async function fetchBikes() {
      try {
        const response = await api.get('/bikes');
        const data = response.data;
        const bikeList = Array.isArray(data) ? data : data?.bikes;

        if (!Array.isArray(bikeList)) {
          throw new Error('Invalid bike list response');
        }

        setBikes(bikeList);
      } catch {
        setError('Failed to load bikes.');
      } finally {
        setLoading(false);
      }
    }

    fetchBikes();
  }, []);

  const filteredBikes = bikes.filter(
    (bike) =>
      statusFilter === 'all' ||
      bike.bike_status === statusFilter
  );

  return (
   <section className="bikes-page">
  <h1>Bikes</h1>
      <p>Find an available bike for your next ride.</p>

      <label htmlFor="status">Filter by status: </label>

      <select
        id="status"
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
      >
        <option value="all">All bikes</option>
        <option value="available">Available</option>
        <option value="reserved">Reserved</option>
        <option value="rented">Rented</option>
        <option value="maintenance">Maintenance</option>
      </select>

      {selectedBike && (
        <section>
          <h2>Selected Bike #{selectedBike.bike_id}</h2>
          <p>Status: {selectedBike.bike_status}</p>

          <BikeQr
            key={selectedBike.bike_id}
            bikeId={selectedBike.bike_id}
          />

          <div>
            <button
              type="button"
              disabled={
                !['available', 'reserved'].includes(
                  selectedBike.bike_status
                )
              }
              onClick={() =>
                navigate(`/unlock/${selectedBike.bike_id}`)
              }
            >
              Continue to Unlock
            </button>

            <button
              type="button"
              onClick={() => setSelectedBike(null)}
            >
              Cancel
            </button>
          </div>
        </section>
      )}

      {loading && <p>Loading bikes...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && filteredBikes.length === 0 && (
        <p>No bikes found.</p>
      )}

      {filteredBikes.map((bike) => (
        <article key={bike.bike_id}>
          <h2>Bike #{bike.bike_id}</h2>

          <p>Status: {bike.bike_status}</p>
          <p>Battery: {bike.battery_level}%</p>

          <progress
            aria-label="Battery level"
            value={bike.battery_level}
            max={100}
          />

          <div>
            <button
              type="button"
              onClick={() => {
                setSelectedBike(bike);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              Select Bike
            </button>
          </div>

          <hr />
        </article>
      ))}
    </section>
  );
}

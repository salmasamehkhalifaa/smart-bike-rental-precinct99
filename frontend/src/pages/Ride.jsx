import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import BikeMap from '../components/BikeMap.jsx';
import EndRide from '../components/EndRide.jsx';
import RideSummary from '../components/RideSummary.jsx';
import '../styles/ride.css';

const GPS_REFRESH_MS = 5000;

function formatTimer(milliseconds) {
  const total = Math.max(0, Math.floor(milliseconds / 1000));
  const pad = (value) => String(value).padStart(2, '0');
  const hours = Math.floor(total / 3600);
  const minutes = pad(Math.floor((total % 3600) / 60));
  return `${hours > 0 ? `${pad(hours)}:` : ''}${minutes}:${pad(total % 60)}`;
}

// RideTimer: counts up from the start time saved by the API.
function RideTimer({ startTime }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  return <p className="ride-timer" role="timer">{formatTimer(now - new Date(startTime))}</p>;
}

// LiveLocation: asks the API for the bike's position every few seconds.
// It stops by itself when the ride ends, because the component is removed.
function LiveLocation({ bikeId }) {
  const [location, setLocation] = useState(null);
  const [problem, setProblem] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let timer;

    async function refresh() {
      try {
        const { data } = await api.get(`/bikes/${bikeId}/location`, { signal: controller.signal });
        setLocation(data.location);
        setProblem('');
      } catch (error) {
        if (controller.signal.aborted) return;
        setProblem(error.response?.status === 404
          ? 'Waiting for the first GPS signal from this bike.'
          : 'Live location is not updating. Trying again…');
      }
      if (!controller.signal.aborted) timer = setTimeout(refresh, GPS_REFRESH_MS);
    }

    refresh();

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [bikeId]);

  return (
    <>
      {location && (
        <BikeMap latitude={Number(location.latitude)} longitude={Number(location.longitude)} />
      )}
      <p className="ride-gps" role="status">
        {problem || (location
          ? `Last GPS update: ${new Date(location.recorded_at).toLocaleTimeString()}`
          : 'Loading the map…')}
      </p>
    </>
  );
}

// Active ride page. The open ride comes from the API, so it survives a page refresh.
function Ride() {
  const [ride, setRide] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    api.get('/rentals/history', { signal: controller.signal })
      .then(({ data }) => {
        setRide(data.rentals.find((rental) => rental.status === 'active') ?? null);
        setLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setError('Your ride could not be loaded. Check your connection and refresh.');
        setLoading(false);
      });
    return () => controller.abort();
  }, []);

  if (summary) return <RideSummary rental={summary} />;

  return (
    <section className="ride-page">
      {ride && <p className="ride-eyebrow">Bike #{ride.bike_id}</p>}
      <h1>Active ride</h1>

      {loading && <p role="status">Loading your ride…</p>}
      {error && <p className="ride-error" role="alert">{error}</p>}

      {!loading && !error && !ride && (
        <div className="card">
          <p>You have no active ride.</p>
          <Link className="btn-primary ride-link" to="/bikes">Find a bike</Link>
        </div>
      )}

      {ride && (
        <>
          <RideTimer startTime={ride.start_time} />
          <LiveLocation bikeId={ride.bike_id} />
          <EndRide rentalId={ride.rental_id} onEnded={setSummary} />
        </>
      )}
    </section>
  );
}

export default Ride;

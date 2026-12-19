import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

const format = (value, digits = 2) =>
  Number(value ?? 0).toLocaleString(undefined, { maximumFractionDigits: digits });

// RideSummary: the numbers the API calculated when the ride ended.
function RideSummary({ rental }) {
  const rows = [
    ['Distance', 'ride', `${format(rental.distance_km)} km`],
    ['Duration', 'history', `${format(rental.duration_minutes, 0)} min`],
    ['CO₂ saved', 'leaf', `${format(rental.co2_saved_g, 0)} g`],
    ['Calories', 'energy', `${format(rental.calories_burned, 0)} kcal`],
    ['Cost', 'cost', `${format(rental.total_cost)} EGP`],
  ];

  return (
    <section className="ride-page">
      <p className="ride-eyebrow">Ride complete</p>
      <h1>Ride summary</h1>
      <p className="ride-intro">Bike #{rental.bike_id} returned to {rental.end_station_name}.</p>
      <dl className="ride-summary">
        {rows.map(([label, icon, value]) => (
          <div className="card" key={label}>
            <dt><Icon name={icon} size={20} /> {label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <Link className="btn-primary ride-link" to="/history">View ride history</Link>
    </section>
  );
}

export default RideSummary;

import { Link } from 'react-router-dom';

const format = (value, digits = 2) =>
  Number(value ?? 0).toLocaleString(undefined, { maximumFractionDigits: digits });

// RideSummary: the numbers the API calculated when the ride ended.
function RideSummary({ rental }) {
  const rows = [
    ['Distance', `${format(rental.distance_km)} km`],
    ['Duration', `${format(rental.duration_minutes, 0)} min`],
    ['CO₂ saved', `${format(rental.co2_saved_g, 0)} g`],
    ['Calories', `${format(rental.calories_burned, 0)} kcal`],
    ['Cost', `${format(rental.total_cost)} EGP`],
  ];

  return (
    <section className="ride-page">
      <p className="ride-eyebrow">Ride complete</p>
      <h1>Ride summary</h1>
      <p className="ride-intro">Bike #{rental.bike_id} returned to {rental.end_station_name}.</p>
      <dl className="ride-summary">
        {rows.map(([label, value]) => (
          <div className="card" key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <Link className="btn-primary ride-link" to="/history">View ride history</Link>
    </section>
  );
}

export default RideSummary;

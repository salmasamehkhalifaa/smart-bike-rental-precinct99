import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { PAGE_SIZE, riderApi } from '../api/riderApi';
import { useResource } from '../hooks/useResource';
import '../styles/rider.css';

const number = (value, digits = 0) => value != null && Number.isFinite(Number(value))
  ? Number(value).toLocaleString(undefined, { maximumFractionDigits: digits }) : '—';
const withUnit = (value, unit, digits = 0) => {
  const text = number(value, digits);
  return text === '—' ? text : `${text} ${unit}`;
};
const date = value => {
  const d = new Date(value);
  return value && !Number.isNaN(d.getTime()) ? d.toLocaleString() : '—';
};
function Notice({ children, retry }) {
  return <div className="rider-notice" role="alert">{children} {retry && <button className="rider-button" onClick={retry}>Try again</button>}</div>;
}
function errorMessage(error) {
  return error?.response?.data?.error || error?.message || 'Something went wrong.';
}
export function ProfilePage() {
  const load = useCallback(() => riderApi.getProfile(), []);
  const { data, loading, error, reload } = useResource(load);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  function edit() {
    setForm({ name: data.name || '', phone: data.phone || '' });
    setMessage(''); setSaveError(''); setEditing(true);
  }
  async function save(event) {
    event.preventDefault();
    const changes = {};
    if (form.name.trim() !== data.name) changes.full_name = form.name.trim();
    if (form.phone.trim() !== data.phone) changes.phone_number = form.phone.trim();
    if (Object.keys(changes).length === 0) { setEditing(false); return; }
    setSaving(true); setSaveError('');
    try {
      await riderApi.updateProfile(changes);
      setEditing(false); setMessage('Profile updated.'); reload();
    } catch (e) { setSaveError(errorMessage(e)); }
    finally { setSaving(false); }
  }
  const stats = data?.stats || {};
  const metrics = [
    ['Total rides', number(stats.totalRides)],
    ['Distance travelled', number(stats.distanceKm, 1) + ' km'],
    ['CO₂ saved', number(stats.co2Kg, 2) + ' kg'],
    ['Calories burned', number(stats.calories) + ' kcal'],
  ];
  return <section className="rider-page">
    <p className="rider-eyebrow">RIDER ACCOUNT</p><h1>Your profile</h1>
    <p className="rider-muted">Your details and riding activity.</p>
    {loading ? <p role="status">Loading profile…</p> : error ? <Notice retry={reload}>{error}</Notice> : data && <>
      {message && <p className="rider-success" role="status">{message}</p>}
      <section className="rider-card">
        <div className="rider-card-head"><h2>Personal information</h2>{!editing && <button className="rider-button" onClick={edit}>Edit profile</button>}</div>
        {editing ? <form className="rider-form" onSubmit={save}>
          <label>Full name<input required minLength={2} maxLength={100} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}/></label>
          <label>Phone<input required type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}/></label>
          {saveError && <Notice>{saveError}</Notice>}
          <div className="rider-actions"><button className="rider-button primary" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
          <button type="button" className="rider-button" disabled={saving} onClick={() => setEditing(false)}>Cancel</button></div>
        </form> : <dl className="rider-details">
          <div><dt>Full name</dt><dd>{data.name || '—'}</dd></div>
          <div><dt>GIU email</dt><dd>{data.email || '—'}</dd></div>
          <div><dt>Phone</dt><dd>{data.phone || '—'}</dd></div>
        </dl>}
      </section>
      <section className="rider-section"><h2>Ride impact</h2><div className="rider-metrics">
        {metrics.map(([label, value]) => <div className="rider-card metric" key={label}><span>{label}</span><strong>{value}</strong></div>)}
      </div></section>
      <Link className="rider-link" to="/history">View ride history →</Link>
    </>}
  </section>;
}
export function HistoryPage() {
  const [offset, setOffset] = useState(0);
  const load = useCallback(() => riderApi.getHistory(offset), [offset]);
  const { data, loading, error, reload } = useResource(load);
  return <section className="rider-page">
    <p className="rider-eyebrow">RIDER ACCOUNT</p><h1>Ride history</h1>
    <p className="rider-muted">Review your previous trips.</p>
    {loading ? <p role="status">Loading rides…</p> : error ? <Notice retry={reload}>{error}</Notice> :
      !data?.rides.length ? <section className="rider-card"><h2>No rides yet</h2><p className="rider-muted">Your rides will appear here.</p></section> :
      <div className="rider-rides">{data.rides.map(ride => <article className="rider-card" key={ride.id}>
        <div className="rider-card-head"><h2>Ride #{ride.id}</h2><span className="rider-badge">{ride.status}</span></div>
        <dl className="rider-details">
          <div><dt>Started</dt><dd>{date(ride.date)}</dd></div>
          <div><dt>Ended</dt><dd>{ride.status === 'active' ? 'In progress' : date(ride.endDate)}</dd></div>
          <div><dt>Bike</dt><dd>{ride.bike ?? '—'}</dd></div>
          <div><dt>Return station</dt><dd>{ride.endStation || '—'}</dd></div>
          <div><dt>Duration</dt><dd>{withUnit(ride.durationMinutes, 'min')}</dd></div>
          <div><dt>Distance</dt><dd>{withUnit(ride.distanceKm, 'km', 2)}</dd></div>
          <div><dt>Cost</dt><dd>{withUnit(ride.cost, 'EGP', 2)}</dd></div>
        </dl>
      </article>)}</div>}
    {!loading && !error && (offset > 0 || data?.hasMore) && <div className="rider-actions">
      <button className="rider-button" disabled={offset === 0} onClick={() => setOffset(n => Math.max(0, n - PAGE_SIZE))}>Previous</button>
      <button className="rider-button" disabled={!data?.hasMore} onClick={() => setOffset(n => n + PAGE_SIZE)}>Next</button>
    </div>}
    <Link className="rider-link" to="/profile">← Back to profile</Link>
  </section>;
}

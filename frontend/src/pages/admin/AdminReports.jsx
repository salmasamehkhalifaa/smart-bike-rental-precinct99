import { useState } from 'react'
import useReportsData from '../useReportsData'

export default function AdminReports() {
  const { data, busy, error, refresh } = useReportsData('/reports')
  const [filter, setFilter] = useState('')
  const rows = data?.filter(r => !filter || r.status === filter)
  return <section className="bikeReports">
    <small>Administration</small><h1>Bike reports</h1>
    <div className="brTools">
      <select aria-label="Filter by status" value={filter} onChange={e => setFilter(e.target.value)}>
        <option value="">All statuses</option><option value="open">Open</option>
        <option value="in_progress">In progress</option><option value="resolved">Resolved</option>
      </select>
      <button onClick={refresh} disabled={busy}>Refresh</button>
    </div>
    {busy && <p>Loading reports…</p>}
    {error && <p role="alert">{error}</p>}
    {rows?.length === 0 && <p>No reports match this view.</p>}
    {rows?.map(r => <article key={r.emergency_report_id}>
      <small>Report #{r.emergency_report_id} · {new Date(r.report_time).toLocaleString()}</small>
      <h2>{r.bike_id ? 'Bike #' + r.bike_id : 'No bike specified'} · {r.report_type}</h2>
      <strong>{r.status.replaceAll('_', ' ')}</strong>
      <p>{r.description}</p>
      <div>{r.full_name} · {r.phone_number || 'No phone provided'}</div>
    </article>)}
  </section>
}

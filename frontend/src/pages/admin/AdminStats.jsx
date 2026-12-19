import useReportsData from '../useReportsData'

function Breakdown({ title, values }) {
  const total = values.reduce((sum, [, value]) => sum + Number(value), 0)
  return <article><h2>{title}</h2>
    {values.map(([label, value]) => <div key={label}>
      <div className="brTools"><span>{label}</span><b>{value ?? '—'}</b></div>
      <progress aria-label={label} value={Number(value) || 0} max={total || 1} />
    </div>)}
  </article>
}

export default function AdminStats() {
  const { data: s, busy, error, refresh } = useReportsData('/admin/stats')
  return <section className="bikeReports">
    <small>Administration</small><h1>Fleet overview</h1>
    <button onClick={refresh} disabled={busy}>{busy ? 'Loading…' : 'Refresh'}</button>
    {error && <p role="alert">{error}</p>}
    {s && <div className="brGrid">
      <Breakdown title={'Fleet · ' + s.total_bikes + ' bikes'} values={[
        ['Available', s.available_bikes], ['Reserved', s.reserved_bikes],
        ['Rented', s.rented_bikes], ['Maintenance', s.maintenance_bikes]
      ]} />
      <Breakdown title="Reports by status" values={[
        ['Open', s.open_reports], ['In progress', s.in_progress_reports], ['Resolved', s.resolved_reports]
      ]} />
    </div>}
  </section>
}

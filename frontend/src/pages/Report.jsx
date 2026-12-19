import { useEffect, useState } from 'react'
import api from '../api/client'
import useReportsData from './useReportsData'

export default function Report() {
  const { data: bikes, busy, error, refresh } = useReportsData('/bikes')
  const [bike, setBike] = useState('')
  const [description, setDescription] = useState('')
  const [sending, setSending] = useState(false)
  const [online, setOnline] = useState(navigator.onLine)
  const [feedback, setFeedback] = useState('')
  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])

  async function submit(event) {
    event.preventDefault()
    if (sending || !navigator.onLine) return
    if (!bike || !description.trim()) return setFeedback('Select a bike and describe the damage.')
    setSending(true)
    setFeedback('')
    try {
      const { data } = await api.post('/reports', { bike_id: bike, description: description.trim() })
      setFeedback('Report #' + data.emergency_report_id + ' submitted for bike #' + bike + '.')
      setBike('')
      setDescription('')
    } catch (err) {
      setFeedback(err.response?.data?.error || 'Submission could not be confirmed. Check your connection.')
    } finally {
      setSending(false)
    }
  }

  return <section className="bikeReports">
    <small>Rider support</small><h1>Report damage</h1>
    <p>If the bike feels unsafe, stop riding and move to a safe place.</p>
    {busy && <p>Loading bikes…</p>}
    {error && <p role="alert">{error} <button onClick={refresh}>Retry</button></p>}
    {bikes?.length === 0 && <p>No bikes found. <button onClick={refresh}>Refresh</button></p>}
    {bikes?.length > 0 && <form onSubmit={submit}>
      <label>Bike<select required value={bike} disabled={sending} onChange={e => setBike(e.target.value)}>
        <option value="">Select a bike</option>
        {bikes.map(b => <option key={b.bike_id} value={b.bike_id}>Bike #{b.bike_id} · {b.bike_status}</option>)}
      </select></label>
      <label>What needs repair?<textarea required rows={5} value={description} disabled={sending}
        onChange={e => setDescription(e.target.value)} placeholder="For example, the front brake is loose." /></label>
      <button disabled={sending || !online}>{sending ? 'Sending…' : 'Submit report'}</button>
    </form>}
    {!online && <p role="alert">Reconnect to submit your report.</p>}
    <p role="status">{feedback}</p>
  </section>
}

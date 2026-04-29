import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { bookAppointment, cancelAppointment, getMyAppointments } from '../../services/api'

const initialForm = {
  appointmentDate: '',
  serviceType: '',
  notes: ''
}

export default function CustomerAppointments() {
  const [appointments, setAppointments] = useState([])
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [cancellingId, setCancellingId] = useState(null)
  const [message, setMessage] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const res = await getMyAppointments()
      setAppointments(res.data)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async (appointmentId) => {
    setCancellingId(appointmentId)
    setMessage('')
    try {
      await cancelAppointment(appointmentId)
      setMessage('Appointment cancelled successfully.')
      await load()
    } catch (err) {
      setMessage(err?.response?.data?.message || 'Failed to cancel appointment.')
    } finally {
      setCancellingId(null)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setMessage('')
    try {
      const localDate = new Date(form.appointmentDate)
      if (Number.isNaN(localDate.getTime())) {
        throw new Error('Please choose a valid appointment date and time.')
      }
      await bookAppointment({
        appointmentDate: localDate.toISOString(),
        serviceType: form.serviceType.trim(),
        notes: form.notes.trim()
      })
      setForm(initialForm)
      setMessage('Appointment booked successfully.')
      await load()
    } catch (err) {
      setMessage(err?.response?.data?.message || err?.message || 'Failed to book appointment.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Layout title="Appointments" subtitle="Book a service and track your schedule.">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <h4 style={{ marginTop: 0 }}>Book Appointment</h4>
          {message && <div style={{ marginBottom: 10, fontSize: 13 }}>{message}</div>}
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label>Date & Time</label>
              <input
                type="datetime-local"
                value={form.appointmentDate}
                onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })}
                required
              />
            </div>
            <div className="input-group">
              <label>Service Type</label>
              <select
                value={form.serviceType}
                onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
                required
              >
                <option value="">Select service...</option>
                <option value="Oil Change">Oil Change</option>
                <option value="Brake Service">Brake Service</option>
                <option value="Wheel Alignment">Wheel Alignment</option>
                <option value="General Maintenance">General Maintenance</option>
              </select>
            </div>
            <div className="input-group">
              <label>Notes</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={3}
              />
            </div>
            <button className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Booking...' : 'Book Appointment'}
            </button>
          </form>
        </div>

        <div className="card">
          <h4 style={{ marginTop: 0 }}>My Appointments</h4>
          {loading && <p>Loading...</p>}
          {!loading && appointments.length === 0 && <p>No appointments booked yet.</p>}
          {!loading && appointments.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {appointments.map((a) => (
                <div key={a.id} style={{ padding: 12, border: '1px solid #E5E7EB', borderRadius: 8 }}>
                  <div style={{ fontWeight: 600 }}>{a.serviceType}</div>
                  <div style={{ fontSize: 13, color: '#6B7280' }}>{new Date(a.appointmentDate).toLocaleString()}</div>
                  <div style={{ fontSize: 12, marginTop: 4 }}>Status: {a.status}</div>
                  {a.status !== 'Cancelled' && a.status !== 'Completed' && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ marginTop: 8 }}
                      onClick={() => handleCancel(a.id)}
                      disabled={cancellingId === a.id}
                    >
                      {cancellingId === a.id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}

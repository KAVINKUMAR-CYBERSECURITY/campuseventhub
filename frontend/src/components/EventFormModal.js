import React, { useState } from 'react';
import axios from 'axios';

const EventFormModal = ({ event, onClose, onSaved }) => {
  const [form, setForm] = useState({
    title: event?.title || '',
    description: event?.description || '',
    category: event?.category || 'hackathon',
    location: event?.location || '',
    max_participants: event?.max_participants || 100,
    start_date: event?.start_date ? new Date(event.start_date).toISOString().slice(0, 16) : '',
    end_date: event?.end_date ? new Date(event.end_date).toISOString().slice(0, 16) : '',
    tags: event?.tags?.join(', ') || '',
    requirements: event?.requirements || '',
    prizes: event?.prizes || '',
    status: event?.status || 'upcoming',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const payload = {
        ...form,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        max_participants: parseInt(form.max_participants),
      };
      if (event?.id) {
        await axios.put(`/api/events/${event.id}`, payload);
      } else {
        await axios.post('/api/events', payload);
      }
      onSaved();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save event');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 580 }}>
        <div className="modal-header">
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>{event ? 'Edit event' : 'Create new event'}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 22, color: 'var(--gray-400)', cursor: 'pointer' }}>×</button>
        </div>
        <form onSubmit={submit}>
          <div className="modal-body">
            {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

            <div className="form-group">
              <label className="form-label">Event title *</label>
              <input name="title" className="form-input" placeholder="Enter event title" value={form.title} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea name="description" className="form-input" rows={3} placeholder="Describe the event…"
                value={form.description} onChange={handle} style={{ resize: 'none' }} />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select name="category" className="form-select" value={form.category} onChange={handle}>
                  <option value="hackathon">Hackathon</option>
                  <option value="cultural">Cultural</option>
                  <option value="sports">Sports</option>
                  <option value="workshop">Workshop</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select name="status" className="form-select" value={form.status} onChange={handle}>
                  <option value="upcoming">Upcoming</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Location</label>
              <input name="location" className="form-input" placeholder="Event venue" value={form.location} onChange={handle} />
            </div>
            <div className="form-group">
              <label className="form-label">Max participants</label>
              <input name="max_participants" type="number" className="form-input" min={1} value={form.max_participants} onChange={handle} />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Start date & time *</label>
                <input name="start_date" type="datetime-local" className="form-input" value={form.start_date} onChange={handle} required />
              </div>
              <div className="form-group">
                <label className="form-label">End date & time</label>
                <input name="end_date" type="datetime-local" className="form-input" value={form.end_date} onChange={handle} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Tags (comma-separated)</label>
              <input name="tags" className="form-input" placeholder="coding, innovation, prizes" value={form.tags} onChange={handle} />
            </div>
            <div className="form-group">
              <label className="form-label">Requirements</label>
              <input name="requirements" className="form-input" placeholder="What participants need to know" value={form.requirements} onChange={handle} />
            </div>
            <div className="form-group">
              <label className="form-label">Prizes</label>
              <input name="prizes" className="form-input" placeholder="Prize details" value={form.prizes} onChange={handle} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving…' : event ? 'Save changes' : 'Create event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventFormModal;

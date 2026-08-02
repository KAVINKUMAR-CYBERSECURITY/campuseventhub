import React, { useState, useEffect } from 'react';
import axios from 'axios';

const EventModal = ({ event, onClose, user, onRefresh }) => {
  const [tab, setTab] = useState('details');
  const [feedback, setFeedback] = useState([]);
  const [myReg, setMyReg] = useState(null);
  const [regLoading, setRegLoading] = useState(false);
  const [fbForm, setFbForm] = useState({ rating: 0, comments: '' });
  const [fbLoading, setFbLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    axios.get(`/api/feedback/event/${event.id}`).then(r => setFeedback(r.data.data.feedback || []));
    if (user) {
      axios.get('/api/registrations/my').then(r => {
        const reg = r.data.data.find(r => r.event_id === event.id);
        if (reg) setMyReg(reg);
      }).catch(() => {});
    }
  }, [event.id, user]);

  const register = async () => {
    setRegLoading(true); setError(''); setSuccess('');
    try {
      await axios.post('/api/registrations', { event_id: event.id });
      setSuccess('Registration submitted! Pending admin approval.');
      setMyReg({ status: 'pending' });
      if (onRefresh) onRefresh();
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally { setRegLoading(false); }
  };

  const submitFeedback = async (e) => {
    e.preventDefault();
    if (!fbForm.rating) return setError('Please select a rating');
    setFbLoading(true); setError('');
    try {
      await axios.post('/api/feedback', { event_id: event.id, ...fbForm });
      setSuccess('Feedback submitted. Thank you!');
      setFbForm({ rating: 0, comments: '' });
      const r = await axios.get(`/api/feedback/event/${event.id}`);
      setFeedback(r.data.data.feedback || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit feedback');
    } finally { setFbLoading(false); }
  };

  const canRegister = user?.role === 'student' && !myReg && event.status !== 'completed' && event.status !== 'cancelled';
  const canFeedback = user?.role === 'student' && event.status === 'completed' && myReg?.status === 'approved';

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 620 }}>
        {/* Header image */}
        <div style={{
          height: 180, background: `linear-gradient(135deg, ${
            event.category === 'hackathon' ? '#6c47ff, #a78bfa' :
            event.category === 'cultural' ? '#ec4899, #f59e0b' :
            event.category === 'sports' ? '#10b981, #0ea5e9' : '#f97316, #ef4444'
          })`, borderRadius: '20px 20px 0 0', position: 'relative', display: 'flex', alignItems: 'flex-end'
        }}>
          <div style={{ padding: '16px 24px', display: 'flex', gap: 8 }}>
            <span className={`badge badge-${event.category}`}>{event.category}</span>
            <span className={`badge badge-${event.status}`}>{event.status}</span>
          </div>
          <button onClick={onClose} style={{
            position: 'absolute', top: 12, right: 12, width: 32, height: 32, borderRadius: '50%',
            background: 'rgba(255,255,255,0.3)', border: 'none', color: 'white', fontSize: 18, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>×</button>
        </div>

        <div style={{ padding: '20px 24px 0' }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--gray-900)' }}>{event.title}</h2>
          <p style={{ fontSize: 13, color: 'var(--gray-500)', marginTop: 4 }}>College: {event.organizer_college || 'N/A'}</p>

          {(error || success) && (
            <div className={`alert ${error ? 'alert-error' : 'alert-success'}`} style={{ marginTop: 12 }}>
              {error || success}
            </div>
          )}

          {/* Register button */}
          {user && !user.role?.includes('admin') && (
            <div style={{ marginTop: 14 }}>
              {myReg ? (
                <span className={`badge badge-${myReg.status}`} style={{ fontSize: 13, padding: '6px 14px' }}>
                  {myReg.status === 'pending' ? '⏳ Registration pending' :
                   myReg.status === 'approved' ? '✅ Registered' : '❌ Registration rejected'}
                </span>
              ) : canRegister ? (
                <button className="btn btn-primary" onClick={register} disabled={regLoading}>
                  {regLoading ? 'Registering…' : '+ Register for this event'}
                </button>
              ) : null}
            </div>
          )}

          {/* Tabs */}
          <div className="tabs" style={{ marginTop: 20, marginBottom: 0 }}>
            <button className={`tab-btn ${tab === 'details' ? 'active' : ''}`} onClick={() => setTab('details')}>Event details</button>
            <button className={`tab-btn ${tab === 'comments' ? 'active' : ''}`} onClick={() => setTab('comments')}>
              Comments ({feedback.length})
            </button>
          </div>
        </div>

        <div style={{ padding: '20px 24px 24px', maxHeight: 400, overflowY: 'auto' }}>
          {tab === 'details' ? (
            <div>
              {event.description && <p style={{ color: 'var(--gray-600)', marginBottom: 16, lineHeight: 1.6 }}>{event.description}</p>}
              <div className="grid-2" style={{ gap: 12, marginBottom: 16 }}>
                {[
                  { icon: '🕐', label: 'Start time', value: event.start_date ? new Date(event.start_date).toLocaleString() : 'TBD' },
                  { icon: '🕔', label: 'End time', value: event.end_date ? new Date(event.end_date).toLocaleString() : 'TBD' },
                  { icon: '📍', label: 'Location', value: event.location || 'TBD' },
                  { icon: '👥', label: 'Participants', value: `${event.participant_count || 0} / ${event.max_participants}` },
                ].map(item => (
                  <div key={item.label} style={{ padding: '12px 14px', background: 'var(--gray-50)', borderRadius: 8 }}>
                    <div style={{ fontSize: 12, color: 'var(--gray-400)', marginBottom: 4 }}>{item.icon} {item.label}</div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--gray-800)' }}>{item.value}</div>
                  </div>
                ))}
              </div>
              {event.tags?.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--gray-700)', marginBottom: 8 }}>Tags</p>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {event.tags.map(tag => (
                      <span key={tag} style={{ padding: '3px 10px', background: 'var(--purple-light)', color: 'var(--purple)', borderRadius: 20, fontSize: 12 }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {event.requirements && (
                <div style={{ marginBottom: 12, padding: 14, background: 'var(--amber-light)', borderRadius: 8 }}>
                  <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--gray-700)', marginBottom: 4 }}>📋 Requirements</p>
                  <p style={{ fontSize: 13, color: 'var(--gray-600)' }}>{event.requirements}</p>
                </div>
              )}
              {event.prizes && (
                <div style={{ padding: 14, background: 'var(--green-light)', borderRadius: 8 }}>
                  <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--gray-700)', marginBottom: 4 }}>🏆 Prizes</p>
                  <p style={{ fontSize: 13, color: 'var(--gray-600)' }}>{event.prizes}</p>
                </div>
              )}
            </div>
          ) : (
            <div>
              {canFeedback && (
                <form onSubmit={submitFeedback} style={{ marginBottom: 24, padding: 16, background: 'var(--gray-50)', borderRadius: 10 }}>
                  <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Leave your feedback</p>
                  <div className="stars" style={{ marginBottom: 12 }}>
                    {[1,2,3,4,5].map(n => (
                      <span key={n} className={`star ${fbForm.rating >= n ? 'filled' : ''}`}
                        onClick={() => setFbForm(f => ({ ...f, rating: n }))}>★</span>
                    ))}
                  </div>
                  <textarea className="form-input" rows={3} placeholder="Share your experience…"
                    value={fbForm.comments} onChange={e => setFbForm(f => ({ ...f, comments: e.target.value }))}
                    style={{ resize: 'none', marginBottom: 10 }} />
                  <button type="submit" className="btn btn-primary btn-sm" disabled={fbLoading}>
                    {fbLoading ? 'Submitting…' : 'Submit feedback'}
                  </button>
                </form>
              )}
              {feedback.length === 0 ? (
                <div className="empty-state" style={{ padding: 32 }}>
                  <p>No comments yet. Be the first to share your experience!</p>
                </div>
              ) : (
                feedback.map(f => (
                  <div key={f.id} style={{ padding: '14px 0', borderBottom: '1px solid var(--gray-100)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--purple)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600 }}>
                          {f.user_name?.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 500 }}>{f.user_name}</div>
                          <div style={{ fontSize: 12, color: 'var(--gray-400)' }}>{f.user_college}</div>
                        </div>
                      </div>
                      <div className="stars" style={{ gap: 2 }}>
                        {[1,2,3,4,5].map(n => (
                          <span key={n} style={{ fontSize: 13, color: f.rating >= n ? 'var(--amber)' : 'var(--gray-300)' }}>★</span>
                        ))}
                      </div>
                    </div>
                    {f.comments && <p style={{ fontSize: 13, color: 'var(--gray-600)', paddingLeft: 36 }}>{f.comments}</p>}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventModal;

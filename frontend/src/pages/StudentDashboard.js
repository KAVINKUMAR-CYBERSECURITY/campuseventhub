import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/registrations/my')
      .then(r => setRegistrations(r.data.data))
      .finally(() => setLoading(false));
  }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this registration?')) return;
    await axios.delete(`/api/registrations/${id}`);
    setRegistrations(rs => rs.filter(r => r.id !== id));
  };

  const upcoming = registrations.filter(r => r.event_status === 'upcoming' || r.event_status === 'ongoing');
  const past = registrations.filter(r => r.event_status === 'completed' || r.event_status === 'cancelled');

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--gray-900)' }}>My Dashboard</h1>
          <p style={{ color: 'var(--gray-500)', marginTop: 4 }}>Welcome back, {user?.name}</p>
        </div>
        <Link to="/events" className="btn btn-primary">Browse events</Link>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: 28 }}>
        {[
          { label: 'Total registrations', value: registrations.length, icon: '📋', color: 'var(--purple)', bg: 'var(--purple-light)' },
          { label: 'Approved', value: registrations.filter(r => r.status === 'approved').length, icon: '✅', color: 'var(--green)', bg: 'var(--green-light)' },
          { label: 'Pending', value: registrations.filter(r => r.status === 'pending').length, icon: '⏳', color: 'var(--amber)', bg: 'var(--amber-light)' },
          { label: 'Events attended', value: past.filter(r => r.status === 'approved').length, icon: '🏅', color: 'var(--teal)', bg: 'var(--teal-light)' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
            <div>
              <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner" style={{ width: 32, height: 32 }}></div></div>
      ) : registrations.length === 0 ? (
        <div className="card">
          <div className="empty-state" style={{ padding: 60 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🎟️</div>
            <h3>No registrations yet</h3>
            <p>Browse events and register to get started</p>
            <Link to="/events" className="btn btn-primary">Browse events</Link>
          </div>
        </div>
      ) : (
        <>
          {upcoming.length > 0 && (
            <div className="card" style={{ marginBottom: 24 }}>
              <div className="card-header">
                <h2 style={{ fontSize: 16, fontWeight: 600 }}>Upcoming events ({upcoming.length})</h2>
              </div>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>Category</th>
                      <th>Date</th>
                      <th>Location</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upcoming.map(r => (
                      <tr key={r.id}>
                        <td style={{ fontWeight: 500 }}>{r.title}</td>
                        <td><span className={`badge badge-${r.category}`}>{r.category}</span></td>
                        <td style={{ color: 'var(--gray-500)', fontSize: 13 }}>
                          {r.start_date ? new Date(r.start_date).toLocaleDateString() : 'TBD'}
                        </td>
                        <td style={{ color: 'var(--gray-500)', fontSize: 13 }}>{r.location || '—'}</td>
                        <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                        <td>
                          {r.status === 'pending' && (
                            <button className="btn btn-danger btn-sm" onClick={() => cancel(r.id)}>Cancel</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {past.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h2 style={{ fontSize: 16, fontWeight: 600 }}>Past events ({past.length})</h2>
              </div>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>Category</th>
                      <th>Date</th>
                      <th>Registration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {past.map(r => (
                      <tr key={r.id}>
                        <td style={{ fontWeight: 500 }}>{r.title}</td>
                        <td><span className={`badge badge-${r.category}`}>{r.category}</span></td>
                        <td style={{ color: 'var(--gray-500)', fontSize: 13 }}>
                          {r.start_date ? new Date(r.start_date).toLocaleDateString() : 'TBD'}
                        </td>
                        <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default StudentDashboard;

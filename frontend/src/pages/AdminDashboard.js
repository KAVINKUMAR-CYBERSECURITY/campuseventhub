import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import EventFormModal from '../components/EventFormModal';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [showEventForm, setShowEventForm] = useState(false);
  const [editEvent, setEditEvent] = useState(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [statsR, eventsR, regsR] = await Promise.all([
        axios.get('/api/admin/stats'),
        axios.get('/api/events/my/events'),
        axios.get('/api/admin/registrations'),
      ]);
      setStats(statsR.data.data);
      setEvents(eventsR.data.data);
      setRegistrations(regsR.data.data);
      if (user?.role === 'super_admin') {
        const [usersR, logsR] = await Promise.all([
          axios.get('/api/admin/users'),
          axios.get('/api/admin/logs'),
        ]);
        setUsers(usersR.data.data);
        setLogs(logsR.data.data);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const updateRegStatus = async (id, status) => {
    await axios.patch(`/api/registrations/${id}`, { status });
    setRegistrations(rs => rs.map(r => r.id === id ? { ...r, status } : r));
  };

  const deleteEvent = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    await axios.delete(`/api/events/${id}`);
    setEvents(es => es.filter(e => e.id !== id));
    fetchAll();
  };

  const isSuperAdmin = user?.role === 'super_admin';

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 48 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--gray-900)' }}>
            {isSuperAdmin ? 'Admin Dashboard' : 'Event Organizer Dashboard'}
          </h1>
          <p style={{ color: 'var(--gray-500)', marginTop: 4 }}>Manage {isSuperAdmin ? 'platform activities and monitor performance' : 'your events and track performance'}</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {isSuperAdmin && <button className="btn btn-secondary btn-sm">🔒 Security</button>}
          <button className="btn btn-primary" onClick={() => { setEditEvent(null); setShowEventForm(true); }}>
            + Create event
          </button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid-4" style={{ marginBottom: 28 }}>
          {[
            { label: 'Total events', value: stats.total_events, icon: '📅', color: 'var(--purple)', bg: 'var(--purple-light)', change: '+12%' },
            { label: 'Active users', value: stats.total_users, icon: '👥', color: 'var(--green)', bg: 'var(--green-light)', change: '+8%' },
            { label: 'Total registrations', value: stats.total_registrations, icon: '📊', color: 'var(--teal)', bg: 'var(--teal-light)', change: '+23%' },
            { label: 'Pending reviews', value: stats.pending_reviews, icon: '⚠️', color: 'var(--amber)', bg: 'var(--amber-light)', change: '-2%' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div className="stat-icon" style={{ background: s.bg }}>{s.icon}</div>
              <div style={{ flex: 1 }}>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
              <span className={`stat-change ${s.change.startsWith('+') ? 'up' : 'down'}`}>{s.change}</span>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="tabs">
        {['overview', 'events', 'registrations', ...(isSuperAdmin ? ['users', 'logs'] : [])].map(t => (
          <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner" style={{ width: 32, height: 32 }}></div></div>
      ) : (
        <>
          {/* Overview */}
          {tab === 'overview' && (
            <div className="grid-2">
              <div className="card">
                <div className="card-header"><h2 style={{ fontSize: 15, fontWeight: 600 }}>Recent events</h2></div>
                {events.slice(0, 5).map(e => (
                  <div key={e.id} style={{ padding: '12px 24px', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--gray-100)' }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{e.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--gray-400)' }}>{e.organizer_college} · {e.participant_count || 0} participants</div>
                    </div>
                    <span className={`badge badge-${e.category}`}>{e.category}</span>
                  </div>
                ))}
                {events.length === 0 && <div className="empty-state" style={{ padding: 32 }}>No events yet</div>}
              </div>
              {isSuperAdmin && (
                <div className="card">
                  <div className="card-header"><h2 style={{ fontSize: 15, fontWeight: 600 }}>System health</h2></div>
                  <div style={{ padding: 24 }}>
                    {[
                      { label: 'Server status', value: 'Healthy', color: 'var(--green)' },
                      { label: 'Database', value: 'Connected', color: 'var(--green)' },
                      { label: 'API response', value: '~85ms', color: 'var(--teal)' },
                      { label: 'Uptime', value: '99.9%', color: 'var(--green)' },
                    ].map(item => (
                      <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--gray-100)' }}>
                        <span style={{ color: 'var(--gray-600)', fontSize: 14 }}>{item.label}</span>
                        <span style={{ color: item.color, fontWeight: 600, fontSize: 14 }}>{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Events */}
          {tab === 'events' && (
            <div className="card">
              <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: 15, fontWeight: 600 }}>Event management</h2>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-secondary btn-sm">Approve pending</button>
                  <button className="btn btn-ghost btn-sm" style={{ color: 'var(--red)' }}>Flagged events</button>
                </div>
              </div>
              {events.length === 0 ? (
                <div className="empty-state">No events yet. <button className="btn btn-primary btn-sm" onClick={() => setShowEventForm(true)}>Create one</button></div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead><tr><th>Event</th><th>College</th><th>Category</th><th>Participants</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                      {events.map(e => (
                        <tr key={e.id}>
                          <td style={{ fontWeight: 500 }}>{e.title}</td>
                          <td style={{ fontSize: 13, color: 'var(--gray-500)' }}>{e.organizer_college || '—'}</td>
                          <td><span className={`badge badge-${e.category}`}>{e.category}</span></td>
                          <td style={{ fontSize: 13 }}>{e.participant_count || 0} / {e.max_participants}</td>
                          <td><span className={`badge badge-${e.status}`}>{e.status}</span></td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button className="btn btn-secondary btn-sm" onClick={() => { setEditEvent(e); setShowEventForm(true); }}>Edit</button>
                              <button className="btn btn-danger btn-sm" onClick={() => deleteEvent(e.id, e.title)}>Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Registrations */}
          {tab === 'registrations' && (
            <div className="card">
              <div className="card-header"><h2 style={{ fontSize: 15, fontWeight: 600 }}>All registrations ({registrations.length})</h2></div>
              {registrations.length === 0 ? (
                <div className="empty-state">No registrations yet</div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead><tr><th>Student</th><th>College</th><th>Event</th><th>Category</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                      {registrations.map(r => (
                        <tr key={r.id}>
                          <td>
                            <div style={{ fontWeight: 500, fontSize: 14 }}>{r.student_name}</div>
                            <div style={{ fontSize: 12, color: 'var(--gray-400)' }}>{r.student_email}</div>
                          </td>
                          <td style={{ fontSize: 13, color: 'var(--gray-500)' }}>{r.student_college || '—'}</td>
                          <td style={{ fontSize: 13 }}>{r.event_title}</td>
                          <td><span className={`badge badge-${r.category}`}>{r.category}</span></td>
                          <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                          <td>
                            {r.status === 'pending' && (
                              <div style={{ display: 'flex', gap: 6 }}>
                                <button className="btn btn-sm" style={{ background: 'var(--green)', color: 'white', fontSize: 12 }}
                                  onClick={() => updateRegStatus(r.id, 'approved')}>✓ Approve</button>
                                <button className="btn btn-danger btn-sm" style={{ fontSize: 12 }}
                                  onClick={() => updateRegStatus(r.id, 'rejected')}>✗ Reject</button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Users (super admin only) */}
          {tab === 'users' && isSuperAdmin && (
            <div className="card">
              <div className="card-header"><h2 style={{ fontSize: 15, fontWeight: 600 }}>User management ({users.length})</h2></div>
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Name</th><th>Email</th><th>College</th><th>Role</th><th>Joined</th></tr></thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--purple)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600 }}>
                              {u.name?.charAt(0)}
                            </div>
                            <span style={{ fontWeight: 500, fontSize: 14 }}>{u.name}</span>
                          </div>
                        </td>
                        <td style={{ fontSize: 13, color: 'var(--gray-500)' }}>{u.email}</td>
                        <td style={{ fontSize: 13 }}>{u.college || '—'}</td>
                        <td><span className={`badge badge-${u.role}`}>{u.role?.replace('_', ' ')}</span></td>
                        <td style={{ fontSize: 12, color: 'var(--gray-400)' }}>{new Date(u.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Logs (super admin only) */}
          {tab === 'logs' && isSuperAdmin && (
            <div className="card">
              <div className="card-header"><h2 style={{ fontSize: 15, fontWeight: 600 }}>Admin logs</h2></div>
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Action</th><th>By</th><th>Role</th><th>Time</th></tr></thead>
                  <tbody>
                    {logs.map(l => (
                      <tr key={l.id}>
                        <td style={{ fontSize: 13 }}>{l.action}</td>
                        <td style={{ fontSize: 13, fontWeight: 500 }}>{l.user_name || '—'}</td>
                        <td>{l.user_role && <span className={`badge badge-${l.user_role}`}>{l.user_role?.replace('_', ' ')}</span>}</td>
                        <td style={{ fontSize: 12, color: 'var(--gray-400)' }}>{new Date(l.timestamp).toLocaleString()}</td>
                      </tr>
                    ))}
                    {logs.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--gray-400)', padding: 32 }}>No logs yet</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {showEventForm && (
        <EventFormModal
          event={editEvent}
          onClose={() => { setShowEventForm(false); setEditEvent(null); }}
          onSaved={() => { setShowEventForm(false); setEditEvent(null); fetchAll(); }}
        />
      )}
    </div>
  );
};

export default AdminDashboard;

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import EventModal from '../components/EventModal';

const Events = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [filters, setFilters] = useState({ category: '', status: '', search: '' });

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.category) params.category = filters.category;
      if (filters.status) params.status = filters.status;
      if (filters.search) params.search = filters.search;
      const r = await axios.get('/api/events', { params });
      setEvents(r.data.data);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetchEvents(); }, [filters.category, filters.status]);

  const handleSearch = (e) => {
    if (e.key === 'Enter') fetchEvents();
  };

  const categoryColors = {
    hackathon: 'badge-hackathon', cultural: 'badge-cultural',
    sports: 'badge-sports', workshop: 'badge-workshop'
  };

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, color: 'var(--gray-900)' }}>All Events</h1>
        <p style={{ color: 'var(--gray-500)', marginTop: 4 }}>Discover and register for exciting inter-college events</p>
      </div>

      {/* Search + Filters */}
      <div className="card" style={{ padding: 20, marginBottom: 24 }}>
        <input
          className="form-input" placeholder="Search events…"
          value={filters.search}
          onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
          onKeyDown={handleSearch}
          style={{ marginBottom: 16 }}
        />
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 13, color: 'var(--gray-500)', fontWeight: 500 }}>🔽 Filters</span>
          <select className="form-select" style={{ width: 160 }}
            value={filters.category} onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}>
            <option value="">All types</option>
            <option value="hackathon">Hackathon</option>
            <option value="cultural">Cultural</option>
            <option value="sports">Sports</option>
            <option value="workshop">Workshop</option>
          </select>
          <select className="form-select" style={{ width: 160 }}
            value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
            <option value="">All status</option>
            <option value="upcoming">Upcoming</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
          </select>
          <button className="btn btn-secondary btn-sm" onClick={fetchEvents}>Search</button>
        </div>
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner" style={{ width: 32, height: 32 }}></div></div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 12 }}>🗓️</div>
          <h3>No events found</h3>
          <p>Try adjusting your filters or search terms</p>
        </div>
      ) : (
        <div className="grid-3">
          {events.map(event => (
            <div key={event.id} className="card" style={{ cursor: 'pointer', transition: 'transform 0.15s, box-shadow 0.15s', overflow: 'hidden' }}
              onClick={() => setSelected(event)}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>
              {/* Image placeholder */}
              <div style={{
                height: 160, background: `linear-gradient(135deg, ${
                  event.category === 'hackathon' ? '#6c47ff, #a78bfa' :
                  event.category === 'cultural' ? '#ec4899, #f59e0b' :
                  event.category === 'sports' ? '#10b981, #0ea5e9' :
                  '#f97316, #ef4444'
                })`, position: 'relative'
              }}>
                <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 6 }}>
                  <span className={`badge ${categoryColors[event.category] || 'badge-workshop'}`}>{event.category}</span>
                  <span className={`badge badge-${event.status}`}>{event.status}</span>
                </div>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, opacity: 0.3 }}>
                  {event.category === 'hackathon' ? '💻' : event.category === 'cultural' ? '🎭' : event.category === 'sports' ? '🏆' : '📚'}
                </div>
              </div>
              <div style={{ padding: '16px 20px 20px' }}>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--gray-900)', marginBottom: 6, lineHeight: 1.4 }}>{event.title}</h3>
                <p style={{ fontSize: 13, color: 'var(--gray-500)', lineHeight: 1.5, marginBottom: 12,
                  overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                  {event.description}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: 'var(--gray-400)' }}>
                  <span>📅 {event.start_date ? new Date(event.start_date).toLocaleDateString() : 'TBD'}</span>
                  <span>👥 {event.participant_count || 0} / {event.max_participants}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <EventModal event={selected} onClose={() => setSelected(null)} user={user} onRefresh={fetchEvents} />
      )}
    </div>
  );
};

export default Events;

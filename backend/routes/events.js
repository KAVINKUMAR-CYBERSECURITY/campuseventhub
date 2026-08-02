const express = require('express');
const { pool } = require('../db');
const { auth, requireRole, logAction } = require('../middleware/auth');

const router = express.Router();
const log = logAction(pool);

// Get all events (public with optional filters)
router.get('/', async (req, res) => {
  const { category, status, search, college_id } = req.query;
  let query = `
    SELECT e.*, u.name as organizer_name, u.college as organizer_college,
      COUNT(DISTINCT r.id) FILTER (WHERE r.status = 'approved') as participant_count
    FROM events e
    LEFT JOIN users u ON e.college_id = u.id
    LEFT JOIN registrations r ON e.id = r.event_id
    WHERE 1=1
  `;
  const params = [];
  if (category) { params.push(category); query += ` AND e.category = $${params.length}`; }
  if (status) { params.push(status); query += ` AND e.status = $${params.length}`; }
  if (college_id) { params.push(college_id); query += ` AND e.college_id = $${params.length}`; }
  if (search) { params.push(`%${search}%`); query += ` AND (e.title ILIKE $${params.length} OR e.description ILIKE $${params.length})`; }
  query += ' GROUP BY e.id, u.name, u.college ORDER BY e.created_at DESC';
  try {
    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get single event
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT e.*, u.name as organizer_name, u.college as organizer_college,
        COUNT(DISTINCT r.id) FILTER (WHERE r.status = 'approved') as participant_count
      FROM events e
      LEFT JOIN users u ON e.college_id = u.id
      LEFT JOIN registrations r ON e.id = r.event_id
      WHERE e.id = $1
      GROUP BY e.id, u.name, u.college
    `, [req.params.id]);
    if (!result.rows[0]) return res.status(404).json({ success: false, error: 'Event not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create event (admin only)
router.post('/', auth, requireRole('college_admin', 'super_admin'), async (req, res) => {
  const { title, description, category, location, max_participants, start_date, end_date, tags, requirements, prizes } = req.body;
  if (!title || !category || !start_date) {
    return res.status(400).json({ success: false, error: 'Title, category, and start date are required' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO events (college_id, title, description, category, location, max_participants, start_date, end_date, tags, requirements, prizes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [req.user.id, title, description, category, location, max_participants || 100, start_date, end_date, tags || [], requirements, prizes]
    );
    await log(`Created event: ${title}`, req.user.id);
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update event
router.put('/:id', auth, requireRole('college_admin', 'super_admin'), async (req, res) => {
  const { title, description, category, location, max_participants, start_date, end_date, tags, requirements, prizes, status } = req.body;
  try {
    const result = await pool.query(
      `UPDATE events SET title=$1, description=$2, category=$3, location=$4, max_participants=$5,
       start_date=$6, end_date=$7, tags=$8, requirements=$9, prizes=$10, status=$11
       WHERE id=$12 AND (college_id=$13 OR $14='super_admin') RETURNING *`,
      [title, description, category, location, max_participants, start_date, end_date, tags, requirements, prizes, status, req.params.id, req.user.id, req.user.role]
    );
    if (!result.rows[0]) return res.status(404).json({ success: false, error: 'Event not found or unauthorized' });
    await log(`Updated event: ${title}`, req.user.id);
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Delete event
router.delete('/:id', auth, requireRole('college_admin', 'super_admin'), async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM events WHERE id=$1 AND (college_id=$2 OR $3=\'super_admin\') RETURNING title',
      [req.params.id, req.user.id, req.user.role]
    );
    if (!result.rows[0]) return res.status(404).json({ success: false, error: 'Event not found or unauthorized' });
    await log(`Deleted event: ${result.rows[0].title}`, req.user.id);
    res.json({ success: true, message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get my events (admin)
router.get('/my/events', auth, requireRole('college_admin', 'super_admin'), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT e.*, COUNT(DISTINCT r.id) FILTER (WHERE r.status = 'approved') as participant_count
      FROM events e LEFT JOIN registrations r ON e.id = r.event_id
      WHERE e.college_id = $1 GROUP BY e.id ORDER BY e.created_at DESC
    `, [req.user.id]);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;

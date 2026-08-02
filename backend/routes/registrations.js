const express = require('express');
const { pool } = require('../db');
const { auth, requireRole, logAction } = require('../middleware/auth');

const router = express.Router();
const log = logAction(pool);

// Register for event (student)
router.post('/', auth, async (req, res) => {
  const { event_id } = req.body;
  if (!event_id) return res.status(400).json({ success: false, error: 'event_id is required' });
  try {
    // Check slot availability
    const event = await pool.query(`
      SELECT e.max_participants, COUNT(r.id) FILTER (WHERE r.status='approved') as approved_count
      FROM events e LEFT JOIN registrations r ON e.id = r.event_id
      WHERE e.id = $1 GROUP BY e.max_participants
    `, [event_id]);
    if (!event.rows[0]) return res.status(404).json({ success: false, error: 'Event not found' });
    if (parseInt(event.rows[0].approved_count) >= event.rows[0].max_participants) {
      return res.status(400).json({ success: false, error: 'Event is full' });
    }
    const result = await pool.query(
      'INSERT INTO registrations (event_id, user_id) VALUES ($1, $2) RETURNING *',
      [event_id, req.user.id]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ success: false, error: 'Already registered for this event' });
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get registrations for an event (admin)
router.get('/event/:eventId', auth, requireRole('college_admin', 'super_admin'), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT r.*, u.name, u.email, u.college FROM registrations r
      JOIN users u ON r.user_id = u.id WHERE r.event_id = $1 ORDER BY r.timestamp DESC
    `, [req.params.eventId]);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get my registrations (student)
router.get('/my', auth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT r.*, e.title, e.category, e.start_date, e.end_date, e.location, e.status as event_status
      FROM registrations r JOIN events e ON r.event_id = e.id
      WHERE r.user_id = $1 ORDER BY r.timestamp DESC
    `, [req.user.id]);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update registration status (admin)
router.patch('/:id', auth, requireRole('college_admin', 'super_admin'), async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected', 'pending'].includes(status)) {
    return res.status(400).json({ success: false, error: 'Invalid status' });
  }
  try {
    const result = await pool.query(
      'UPDATE registrations SET status=$1 WHERE id=$2 RETURNING *',
      [status, req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ success: false, error: 'Registration not found' });
    await log(`Registration ${req.params.id} set to ${status}`, req.user.id);
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Cancel registration (student)
router.delete('/:id', auth, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM registrations WHERE id=$1 AND user_id=$2 RETURNING *',
      [req.params.id, req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ success: false, error: 'Registration not found' });
    res.json({ success: true, message: 'Registration cancelled' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;

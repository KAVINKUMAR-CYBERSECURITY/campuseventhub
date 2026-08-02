const express = require('express');
const { pool } = require('../db');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Submit feedback
router.post('/', auth, async (req, res) => {
  const { event_id, rating, comments } = req.body;
  if (!event_id || !rating) return res.status(400).json({ success: false, error: 'event_id and rating are required' });
  if (rating < 1 || rating > 5) return res.status(400).json({ success: false, error: 'Rating must be 1-5' });
  try {
    const result = await pool.query(
      'INSERT INTO feedback (event_id, user_id, rating, comments) VALUES ($1,$2,$3,$4) RETURNING *',
      [event_id, req.user.id, rating, comments]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get feedback for an event
router.get('/event/:eventId', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT f.*, u.name as user_name, u.college as user_college
      FROM feedback f JOIN users u ON f.user_id = u.id
      WHERE f.event_id = $1 ORDER BY f.timestamp DESC
    `, [req.params.eventId]);
    const avgRating = result.rows.length
      ? (result.rows.reduce((sum, r) => sum + r.rating, 0) / result.rows.length).toFixed(1)
      : null;
    res.json({ success: true, data: { feedback: result.rows, average_rating: avgRating, total: result.rows.length } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get feedback analytics (admin)
router.get('/analytics', auth, requireRole('college_admin', 'super_admin'), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT e.title, e.category, AVG(f.rating)::NUMERIC(3,1) as avg_rating,
        COUNT(f.id) as feedback_count
      FROM feedback f JOIN events e ON f.event_id = e.id
      WHERE ($1='super_admin' OR e.college_id=$2)
      GROUP BY e.id, e.title, e.category ORDER BY avg_rating DESC
    `, [req.user.role, req.user.id]);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;

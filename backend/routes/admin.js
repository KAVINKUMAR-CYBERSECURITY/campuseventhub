const express = require('express');
const { pool } = require('../db');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Dashboard stats
router.get('/stats', auth, requireRole('college_admin', 'super_admin'), async (req, res) => {
  try {
    const isSuperAdmin = req.user.role === 'super_admin';
    const filter = isSuperAdmin ? '' : `WHERE e.college_id = '${req.user.id}'`;

    const [eventsRes, usersRes, regsRes, pendingRes] = await Promise.all([
      pool.query(`SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status='upcoming' OR status='ongoing') as active FROM events ${filter}`),
      isSuperAdmin ? pool.query('SELECT COUNT(*) as total FROM users') : pool.query('SELECT COUNT(*) as total FROM users WHERE college = $1', [req.user.college]),
      pool.query(`SELECT COUNT(*) as total FROM registrations r ${isSuperAdmin ? '' : `JOIN events e ON r.event_id = e.id WHERE e.college_id = '${req.user.id}'`}`),
      pool.query(`SELECT COUNT(*) as total FROM registrations r ${isSuperAdmin ? "WHERE r.status='pending'" : `JOIN events e ON r.event_id = e.id WHERE e.college_id = '${req.user.id}' AND r.status='pending'`}`),
    ]);

    res.json({
      success: true,
      data: {
        total_events: parseInt(eventsRes.rows[0].total),
        active_events: parseInt(eventsRes.rows[0].active),
        total_users: parseInt(usersRes.rows[0].total),
        total_registrations: parseInt(regsRes.rows[0].total),
        pending_reviews: parseInt(pendingRes.rows[0].total),
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get all users (super admin)
router.get('/users', auth, requireRole('super_admin'), async (req, res) => {
  try {
    const result = await pool.query('SELECT id, name, email, college, role, created_at FROM users ORDER BY created_at DESC');
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get admin logs
router.get('/logs', auth, requireRole('super_admin'), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT l.*, u.name as user_name, u.role as user_role FROM admin_logs l
      LEFT JOIN users u ON l.user_id = u.id ORDER BY l.timestamp DESC LIMIT 100
    `);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get all registrations (admin)
router.get('/registrations', auth, requireRole('college_admin', 'super_admin'), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT r.*, u.name as student_name, u.email as student_email, u.college as student_college,
        e.title as event_title, e.category
      FROM registrations r
      JOIN users u ON r.user_id = u.id
      JOIN events e ON r.event_id = e.id
      ${req.user.role === 'college_admin' ? `WHERE e.college_id = '${req.user.id}'` : ''}
      ORDER BY r.timestamp DESC
    `);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;

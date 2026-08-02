const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const initDB = async () => {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        college VARCHAR(255),
        role VARCHAR(50) DEFAULT 'student' CHECK (role IN ('student', 'college_admin', 'super_admin')),
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS events (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        college_id UUID REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        category VARCHAR(100),
        location VARCHAR(255),
        max_participants INTEGER DEFAULT 100,
        start_date TIMESTAMP,
        end_date TIMESTAMP,
        tags TEXT[],
        requirements TEXT,
        prizes TEXT,
        status VARCHAR(50) DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed', 'cancelled')),
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS registrations (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        event_id UUID REFERENCES events(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
        timestamp TIMESTAMP DEFAULT NOW(),
        UNIQUE(event_id, user_id)
      );

      CREATE TABLE IF NOT EXISTS feedback (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        event_id UUID REFERENCES events(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        rating INTEGER CHECK (rating >= 1 AND rating <= 5),
        comments TEXT,
        timestamp TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS admin_logs (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        action TEXT NOT NULL,
        user_id UUID REFERENCES users(id) ON DELETE SET NULL,
        timestamp TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('✅ Database tables initialized');

    // Seed demo users
    const bcrypt = require('bcryptjs');
    const hash = await bcrypt.hash('password123', 10);
    await client.query(`
      INSERT INTO users (name, email, password, college, role) VALUES
        ('John Doe', 'john@university.edu', $1, 'Tech University', 'student'),
        ('Sarah Wilson', 'sarah@university.edu', $1, 'Arts College', 'college_admin'),
        ('Dr. Michael Johnson', 'admin@university.edu', $1, 'Tech University', 'super_admin')
      ON CONFLICT (email) DO NOTHING;
    `, [hash]);

    // Seed demo events
    const adminResult = await client.query(`SELECT id FROM users WHERE role = 'college_admin' LIMIT 1`);
    if (adminResult.rows.length > 0) {
      const adminId = adminResult.rows[0].id;
      await client.query(`
        INSERT INTO events (college_id, title, description, category, location, max_participants, start_date, end_date, tags, requirements, prizes, status) VALUES
          ($1, 'Inter-College Hackathon 2024', 'A 48-hour coding marathon bringing together the brightest minds from various colleges to solve real-world problems.', 'hackathon', 'Tech University Main Campus', 200, '2024-02-15 14:30:00', '2024-02-17 14:30:00', ARRAY['coding','innovation','prizes'], 'Registration required for participation', 'Cash prizes worth $5000', 'completed'),
          ($1, 'Cultural Fest - Harmony 2024', 'Celebrate diversity and creativity through music, dance, drama, and art performances from colleges across the region.', 'cultural', 'City Cultural Center', 500, '2024-02-05 23:30:00', '2024-02-06 03:30:00', ARRAY['music','dance','art','culture'], 'Registration required for participation', 'Trophies and certificates', 'completed'),
          ($1, 'Basketball Championship', 'Annual inter-college basketball tournament featuring teams from 10 colleges competing for the championship title.', 'sports', 'Sports University Arena', 190, '2024-02-10 00:00:00', '2024-02-12 00:00:00', ARRAY['sports','basketball','tournament'], 'Team of 5 players required', 'Championship trophy and medals', 'completed'),
          ($1, 'Web Development Workshop', 'Learn modern web development techniques from industry experts. Hands-on sessions on React, Node.js, and cloud deployment.', 'workshop', 'Tech University Lab 3', 65, '2024-03-01 10:00:00', '2024-03-01 17:00:00', ARRAY['workshop','web','react','nodejs'], 'Basic programming knowledge required', 'Certificate of completion', 'upcoming')
        ON CONFLICT DO NOTHING;
      `, [adminId]);
      console.log('✅ Demo data seeded');
    }
  } catch (err) {
    console.error('DB init error:', err.message);
  } finally {
    client.release();
  }
};

module.exports = { pool, initDB };

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', college: '', role: 'student', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return setError('Passwords do not match');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setError(''); setLoading(true);
    try {
      const { confirm, ...data } = form;
      await register(data);
      navigate('/events');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: '100vh', background: 'linear-gradient(135deg, #f0edff 0%, #e8f4ff 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div className="card" style={{ padding: 40 }}>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{
              width: 52, height: 52, background: 'var(--purple)', borderRadius: 14,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 24, margin: '0 auto 16px'
            }}>👤</div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--gray-900)' }}>Create account</h1>
            <p style={{ color: 'var(--gray-500)', fontSize: 14, marginTop: 4 }}>Join CampusEventHub today</p>
          </div>

          {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

          <form onSubmit={submit}>
            <div className="form-group">
              <label className="form-label">Full name</label>
              <input name="name" className="form-input" placeholder="Enter your full name"
                value={form.name} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <input name="email" type="email" className="form-input" placeholder="Enter your email"
                value={form.email} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">College / University</label>
              <input name="college" className="form-input" placeholder="Enter your college name"
                value={form.college} onChange={handle} />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select name="role" className="form-select" value={form.role} onChange={handle}>
                <option value="student">Student</option>
                <option value="college_admin">College Admin / Organizer</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input name="password" type="password" className="form-input" placeholder="Create a password"
                value={form.password} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm password</label>
              <input name="confirm" type="password" className="form-input" placeholder="Confirm your password"
                value={form.confirm} onChange={handle} required />
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}
              style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
              {loading ? <><span className="spinner" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }}></span> Creating account…</> : 'Create account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--gray-500)', marginTop: 20 }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--purple)', fontWeight: 500 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;

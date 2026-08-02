import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === 'student' ? '/events' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally { setLoading(false); }
  };

  const demoLogin = (email) => setForm({ email, password: 'password123' });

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
            }}>📅</div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--gray-900)' }}>Welcome back</h1>
            <p style={{ color: 'var(--gray-500)', fontSize: 14, marginTop: 4 }}>Sign in to your CampusEventHub account</p>
          </div>

          {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

          <form onSubmit={submit}>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <input name="email" type="email" className="form-input" placeholder="Enter your email"
                value={form.email} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input name="password" type="password" className="form-input" placeholder="Enter your password"
                value={form.password} onChange={handle} required />
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}
              style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
              {loading ? <><span className="spinner" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }}></span> Signing in…</> : 'Sign in'}
            </button>
          </form>

          <div style={{ marginTop: 20, padding: 14, background: 'var(--gray-50)', borderRadius: 8, border: '1px solid var(--gray-200)' }}>
            <p style={{ fontSize: 12, color: 'var(--gray-500)', marginBottom: 8, fontWeight: 500 }}>Demo credentials — click to fill:</p>
            {[
              { label: 'Student', email: 'john@university.edu' },
              { label: 'College Admin', email: 'sarah@university.edu' },
              { label: 'Super Admin', email: 'admin@university.edu' },
            ].map(d => (
              <button key={d.email} onClick={() => demoLogin(d.email)}
                style={{ display: 'block', width: '100%', textAlign: 'left', background: 'none', border: 'none', padding: '3px 0', fontSize: 12, color: 'var(--purple)', cursor: 'pointer' }}>
                {d.label}: {d.email}
              </button>
            ))}
          </div>

          <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--gray-500)', marginTop: 20 }}>
            Don't have an account? <Link to="/register" style={{ color: 'var(--purple)', fontWeight: 500 }}>Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;

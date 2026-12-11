import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { Page, GlassCard, toast } from '../components';
import { WARDS, homeFor } from '../constants';
import { errMsg } from '../api';

const DEMOS = [
  { label: '👤 Citizen', email: 'citizen@nammafix.in' },
  { label: '🏛️ Official', email: 'roads@nammafix.in' },
  { label: '📊 Admin', email: 'admin@nammafix.in' }
];

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await login(form.email, form.password);
      toast(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(homeFor(user.role));
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page className="auth-wrap">
      <GlassCard className="auth-card">
        <h1>Welcome back 👋</h1>
        <p className="sub">Login to report, track and resolve Bengaluru's civic issues.</p>
        <form onSubmit={submit}>
          <div className="field">
            <label>Email</label>
            <input className="input" type="email" required placeholder="you@example.com"
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="field">
            <label>Password</label>
            <input className="input" type="password" required placeholder="••••••••"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          {error && <p className="error-text">{error}</p>}
          <button className="btn btn-primary" style={{ width: '100%' }} disabled={busy}>
            {busy ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
        <div className="demo-box">
          <p>Try a demo account (password: <b>Demo@123</b>) — click to fill:</p>
          <div className="demo-chips">
            {DEMOS.map((d) => (
              <button key={d.email} type="button" className="demo-chip"
                onClick={() => setForm({ email: d.email, password: 'Demo@123' })}>
                {d.label}
              </button>
            ))}
          </div>
        </div>
        <p className="auth-alt">New to NammaFix? <Link to="/register">Create an account</Link></p>
      </GlassCard>
    </Page>
  );
}

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', ward: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await register(form);
      toast(`Welcome to NammaFix, ${user.name.split(' ')[0]}!`);
      navigate(homeFor(user.role));
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page className="auth-wrap">
      <GlassCard className="auth-card">
        <h1>Join NammaFix 🏙️</h1>
        <p className="sub">Create a citizen account and start fixing your neighbourhood.</p>
        <form onSubmit={submit}>
          <div className="field">
            <label>Full name</label>
            <input className="input" required placeholder="Your name"
              value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="field">
            <label>Email</label>
            <input className="input" type="email" required placeholder="you@example.com"
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="field">
            <label>Password (min 6 characters)</label>
            <input className="input" type="password" required minLength={6} placeholder="••••••••"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <div className="field">
            <label>Your ward (optional)</label>
            <select className="input" value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })}>
              <option value="">Select ward</option>
              {WARDS.map((w) => <option key={w} value={w}>{w}</option>)}
            </select>
          </div>
          {error && <p className="error-text">{error}</p>}
          <button className="btn btn-primary" style={{ width: '100%' }} disabled={busy}>
            {busy ? 'Creating account…' : 'Create Account'}
          </button>
        </form>
        <p className="auth-alt">
          Officials and admins are provisioned by the city admin. <Link to="/login">Login instead</Link>
        </p>
      </GlassCard>
    </Page>
  );
}
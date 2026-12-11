import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from './AuthContext';
import { CATEGORY_ICON, timeAgo, homeFor } from './constants';
import api, { errMsg } from './api';

export function toast(message, type = 'success') {
  window.dispatchEvent(new CustomEvent('nf-toast', { detail: { message, type, id: Date.now() + Math.random() } }));
}

export function Toaster() {
  const [toasts, setToasts] = useState([]);
  useEffect(() => {
    const onToast = (e) => {
      const t = e.detail;
      setToasts((prev) => [...prev, t]);
      setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== t.id)), 3600);
    };
    window.addEventListener('nf-toast', onToast);
    return () => window.removeEventListener('nf-toast', onToast);
  }, []);
  return (
    <div className="toaster">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            className={`toast ${t.type}`}
            initial={{ opacity: 0, x: 60, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
          >
            <span>{t.type === 'success' ? '✅' : '⚠️'}</span>
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function Background() {
  return (
    <div className="bg-scene">
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />
    </div>
  );
}

export const pageAnim = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -16 },
  transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
};

export function Page({ children, className = '' }) {
  return (
    <motion.div className={`container page ${className}`} {...pageAnim}>
      {children}
    </motion.div>
  );
}

export function GlassCard({ children, className = '', delay = 0, float = false, ...rest }) {
  return (
    <motion.div
      className={`glass glass-hover ${className}`}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={float ? { y: -6 } : undefined}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function StatCard({ icon, label, value, glow, delay = 0 }) {
  return (
    <GlassCard className="stat-card" delay={delay} float style={glow ? { '--glow': glow } : undefined}>
      <span className="stat-icon">{icon}</span>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </GlassCard>
  );
}

export function StatusBadge({ status }) {
  const cls = 'badge-' + String(status).toLowerCase().replace(/\s+/g, '');
  return <span className={`badge ${cls}`}>{status}</span>;
}

export function Spinner() {
  return (
    <div className="spinner-wrap">
      <div className="spinner" />
    </div>
  );
}

export function Empty({ icon = '🌤️', title = 'Nothing here yet', sub = '' }) {
  return (
    <div className="empty glass">
      <div className="big">{icon}</div>
      <h3>{title}</h3>
      {sub && <p className="mt muted">{sub}</p>}
    </div>
  );
}

export function Modal({ open, onClose, title, children }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="modal glass"
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>{title}</h2>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = [{ to: '/feed', label: 'City Issues' }];
  if (user) {
    if (user.role === 'citizen') {
      links.unshift({ to: '/dashboard', label: 'Dashboard' }, { to: '/report', label: 'Report Issue' });
    } else if (user.role === 'official') {
      links.unshift({ to: '/official', label: 'Work Queue' });
    } else if (user.role === 'admin') {
      links.unshift({ to: '/admin', label: 'Analytics' }, { to: '/users', label: 'Users' });
    }
  }
  return (
    <motion.nav className="nav glass" initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }}>
      <Link to={user ? homeFor(user.role) : '/'} className="brand">
        <span className="brand-dot">🏙️</span>
        <span>Namma<em>Fix</em></span>
      </Link>
      <div className="nav-links">
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
            {l.label}
          </NavLink>
        ))}
      </div>
      <div className="nav-right">
        {user ? (
          <>
            <div className="user-chip">
              <span className="avatar">{user.name.charAt(0).toUpperCase()}</span>
              <span>
                {user.name.split(' ')[0]} <span className="role-tag">· {user.role}</span>
              </span>
            </div>
            <button
              className="btn btn-sm btn-ghost"
              onClick={() => {
                logout();
                navigate('/');
                toast('Logged out. See you soon!');
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-sm">Login</Link>
            <Link to="/register" className="btn btn-sm btn-primary">Get Started</Link>
          </>
        )}
      </div>
    </motion.nav>
  );
}

export function IssueCard({ issue, onUpvote, delay = 0 }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [votes, setVotes] = useState(issue.upvotes?.length || 0);
  const [voted, setVoted] = useState(false);
  const [busy, setBusy] = useState(false);

  const upvote = async (e) => {
    e.stopPropagation();
    if (!user) {
      toast('Login to upvote issues', 'error');
      navigate('/login');
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      const { data } = await api.post(`/issues/${issue._id}/upvote`);
      setVotes(data.upvotes);
      setVoted(data.upvoted);
      onUpvote && onUpvote(issue._id, data);
    } catch (err) {
      toast(errMsg(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <GlassCard className="issue-card" delay={delay} float onClick={() => navigate(`/issue/${issue._id}`)}>
      <div className="top">
        <span className="chip">{CATEGORY_ICON[issue.category]} {issue.category}</span>
        <StatusBadge status={issue.status} />
      </div>
      <h3>{issue.title}</h3>
      <p className="desc">{issue.description}</p>
      <div className="meta">
        <span>📍 {issue.ward}</span>
        <span>👤 {issue.reporter?.name || 'Citizen'}</span>
        <span>🕒 {timeAgo(issue.createdAt)}</span>
        <button className={`upvote-btn ${voted ? 'voted' : ''}`} onClick={upvote} style={{ marginLeft: 'auto' }}>
          ▲ {votes}
        </button>
      </div>
    </GlassCard>
  );
}
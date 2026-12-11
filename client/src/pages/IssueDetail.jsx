import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext';
import { Page, GlassCard, StatusBadge, Spinner, Modal, toast } from '../components';
import { CATEGORY_ICON, STATUSES, timeAgo } from '../constants';

const STATUS_COLOR = {
  Open: '#fbbf24',
  Acknowledged: '#60a5fa',
  'In Progress': '#c084fc',
  Resolved: '#34d399',
  Rejected: '#fb7185'
};

export default function IssueDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [officials, setOfficials] = useState([]);
  const [statusForm, setStatusForm] = useState({ status: '', note: '' });
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignId, setAssignId] = useState('');
  const [busy, setBusy] = useState(false);
  const [votes, setVotes] = useState(0);

  const load = async () => {
    try {
      const { data } = await api.get(`/issues/${id}`);
      setIssue(data.issue);
      setVotes(data.issue.upvotes.length);
      setStatusForm({ status: data.issue.status, note: '' });
    } catch (err) {
      toast(errMsg(err), 'error');
      navigate('/feed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    if (user?.role === 'admin') {
      api.get('/users', { params: { role: 'official' } })
        .then(({ data }) => setOfficials(data.users))
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) return <Page><Spinner /></Page>;
  if (!issue) return null;

  const isStaff = user && (user.role === 'official' || user.role === 'admin');
  const isOwner = user && issue.reporter?._id === user.id;
  const canDelete = user && (user.role === 'admin' || (isOwner && issue.status === 'Open'));

  const upvote = async () => {
    if (!user) {
      toast('Login to upvote issues', 'error');
      navigate('/login');
      return;
    }
    try {
      const { data } = await api.post(`/issues/${id}/upvote`);
      setVotes(data.upvotes);
      toast(data.upvoted ? 'Upvoted — your voice counts!' : 'Upvote removed');
    } catch (err) {
      toast(errMsg(err), 'error');
    }
  };

  const updateStatus = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.patch(`/issues/${id}/status`, statusForm);
      setIssue(data.issue);
      setStatusForm({ status: data.issue.status, note: '' });
      toast('Status updated and logged in the timeline');
    } catch (err) {
      toast(errMsg(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const assign = async () => {
    if (!assignId) return toast('Select an official first', 'error');
    setBusy(true);
    try {
      const { data } = await api.patch(`/issues/${id}/assign`, { officialId: assignId });
      setIssue(data.issue);
      setAssignOpen(false);
      toast('Issue assigned');
    } catch (err) {
      toast(errMsg(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm('Delete this issue permanently?')) return;
    try {
      await api.delete(`/issues/${id}`);
      toast('Issue deleted');
      navigate('/feed');
    } catch (err) {
      toast(errMsg(err), 'error');
    }
  };

  return (
    <Page>
      <div className="detail-grid">
        <GlassCard className="detail-main">
          <div className="flex" style={{ flexWrap: 'wrap' }}>
            <span className="chip">{CATEGORY_ICON[issue.category]} {issue.category}</span>
            <StatusBadge status={issue.status} />
            <span className="chip">📍 {issue.ward}</span>
          </div>
          <h1>{issue.title}</h1>
          <p className="full-desc">{issue.description}</p>
          {issue.image && <img src={issue.image} alt="Issue" className="detail-img" />}

          <h2 className="section-title" style={{ marginBottom: 4 }}>Resolution timeline</h2>
          <div className="timeline">
            {[...issue.updates].reverse().map((u, i) => (
              <div className="tl-item" key={i}>
                <span className="tl-dot" style={{ color: STATUS_COLOR[u.status] || '#9aa5c4' }} />
                <div className="tl-body">
                  <div className="tl-head">
                    <b>{u.status}</b>
                    <span className="muted">by {u.byName} ({u.byRole})</span>
                    <span className="tl-time">{timeAgo(u.at)}</span>
                  </div>
                  {u.note && <p className="tl-note">{u.note}</p>}
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        <div>
          <GlassCard className="side-card">
            <h3>Details</h3>
            <div className="kv"><span className="k">Reported by</span><span className="v">{issue.reporter?.name}</span></div>
            <div className="kv"><span className="k">Reported</span><span className="v">{timeAgo(issue.createdAt)}</span></div>
            {issue.landmark && <div className="kv"><span className="k">Landmark</span><span className="v">{issue.landmark}</span></div>}
            <div className="kv"><span className="k">Assigned to</span><span className="v">{issue.assignedTo ? `${issue.assignedTo.name}` : 'Not yet assigned'}</span></div>
            {issue.assignedTo && <div className="kv"><span className="k">Department</span><span className="v">{issue.assignedTo.department}</span></div>}
            {issue.location?.lat && (
              <div className="kv">
                <span className="k">GPS</span>
                <span className="v">
                  <a href={`https://www.google.com/maps?q=${issue.location.lat},${issue.location.lng}`} target="_blank" rel="noreferrer" style={{ color: 'var(--accent2)' }}>
                    {issue.location.lat.toFixed(4)}, {issue.location.lng.toFixed(4)} ↗
                  </a>
                </span>
              </div>
            )}
            <div className="kv"><span className="k">Support</span><span className="v">▲ {votes} upvotes</span></div>
            <button className="btn btn-teal mt" style={{ width: '100%' }} onClick={upvote}>▲ Upvote this issue</button>
          </GlassCard>

          {isStaff && (
            <GlassCard className="side-card">
              <h3>{user.role === 'admin' ? 'Admin actions' : 'Official actions'}</h3>
              <form onSubmit={updateStatus}>
                <div className="field">
                  <label>Update status</label>
                  <select className="input" value={statusForm.status}
                    onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Progress note (public)</label>
                  <textarea className="input" style={{ minHeight: 70 }} placeholder="e.g. Work order issued, crew scheduled for Friday"
                    value={statusForm.note} onChange={(e) => setStatusForm({ ...statusForm, note: e.target.value })} />
                </div>
                <button className="btn btn-primary" style={{ width: '100%' }} disabled={busy}>
                  {busy ? 'Saving…' : 'Post Update'}
                </button>
              </form>
              {user.role === 'admin' && (
                <button className="btn mt" style={{ width: '100%' }} onClick={() => setAssignOpen(true)}>
                  🧑‍💼 Assign to official
                </button>
              )}
            </GlassCard>
          )}

          {canDelete && (
            <button className="btn btn-danger" style={{ width: '100%' }} onClick={remove}>🗑️ Delete issue</button>
          )}
        </div>
      </div>

      <Modal open={assignOpen} onClose={() => setAssignOpen(false)} title="Assign to an official">
        <div className="field">
          <label>Official</label>
          <select className="input" value={assignId} onChange={(e) => setAssignId(e.target.value)}>
            <option value="">Select official</option>
            {officials.map((o) => (
              <option key={o._id} value={o._id}>{o.name} — {o.department}</option>
            ))}
          </select>
        </div>
        <div className="modal-actions">
          <button className="btn" onClick={() => setAssignOpen(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={assign} disabled={busy}>Assign</button>
        </div>
      </Modal>
    </Page>
  );
}
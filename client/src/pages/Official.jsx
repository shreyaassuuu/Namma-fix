import { useEffect, useMemo, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext';
import { Page, StatCard, IssueCard, Spinner, Empty, toast } from '../components';
import { STATUSES } from '../constants';

export default function Official() {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('Pending');

  useEffect(() => {
    (async () => {
      try {
        const params = user.role === 'official' ? { department: user.department } : {};
        const { data } = await api.get('/issues', { params });
        setIssues(data.issues);
      } catch (err) {
        toast(errMsg(err), 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const counts = useMemo(() => ({
    pending: issues.filter((i) => i.status === 'Open').length,
    acknowledged: issues.filter((i) => i.status === 'Acknowledged').length,
    progress: issues.filter((i) => i.status === 'In Progress').length,
    resolved: issues.filter((i) => i.status === 'Resolved').length
  }), [issues]);

  const filtered = useMemo(() => {
    if (tab === 'Pending') return issues.filter((i) => ['Open', 'Acknowledged', 'In Progress'].includes(i.status));
    if (tab === 'All') return issues;
    return issues.filter((i) => i.status === tab);
  }, [issues, tab]);

  if (loading) return <Page><Spinner /></Page>;

  return (
    <Page>
      <div className="page-head">
        <h1>Work Queue 🏛️</h1>
        <p>
          {user.role === 'official'
            ? `${user.department} — issues routed to your department. Open a card to post updates.`
            : 'All departments — you are viewing the queue as admin.'}
        </p>
      </div>

      <div className="grid grid-4">
        <StatCard icon="🆕" label="New / Open" value={counts.pending} glow="rgba(251,191,36,0.15)" />
        <StatCard icon="👀" label="Acknowledged" value={counts.acknowledged} glow="rgba(96,165,250,0.15)" delay={0.08} />
        <StatCard icon="🔧" label="In Progress" value={counts.progress} glow="rgba(192,132,252,0.15)" delay={0.16} />
        <StatCard icon="✅" label="Resolved" value={counts.resolved} glow="rgba(52,211,153,0.15)" delay={0.24} />
      </div>

      <div className="filters glass" style={{ marginTop: 26 }}>
        {['Pending', ...STATUSES, 'All'].map((t) => (
          <button key={t} className={`btn btn-sm ${tab === t ? 'btn-teal' : 'btn-ghost'}`} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Empty icon="🎉" title="Queue is clear" sub="No issues in this view. Great work!" />
      ) : (
        <div className="grid grid-3">
          {filtered.map((issue, i) => <IssueCard key={issue._id} issue={issue} delay={Math.min(i * 0.05, 0.4)} />)}
        </div>
      )}
    </Page>
  );
}
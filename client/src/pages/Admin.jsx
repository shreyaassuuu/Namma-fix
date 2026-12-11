import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from 'recharts';
import api, { errMsg } from '../api';
import { Page, StatCard, GlassCard, StatusBadge, Spinner, toast } from '../components';
import { timeAgo } from '../constants';

const PIE_COLORS = ['#fbbf24', '#60a5fa', '#c084fc', '#34d399', '#fb7185'];

const tooltipStyle = {
  background: 'rgba(16,23,49,0.95)',
  border: '1px solid rgba(255,255,255,0.15)',
  borderRadius: 12,
  color: '#eef2ff',
  fontSize: 13
};

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/stats')
      .then(({ data }) => setStats(data))
      .catch((err) => toast(errMsg(err), 'error'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Page><Spinner /></Page>;
  if (!stats) return null;

  const categoryData = stats.byCategory.map((c) => ({ name: c._id.split(' ')[0], full: c._id, count: c.count }));
  const statusData = stats.byStatus.map((s) => ({ name: s._id, value: s.count }));
  const wardData = stats.byWard.map((w) => ({ name: w._id, count: w.count }));
  const resolutionRate = stats.total ? Math.round((stats.resolved / stats.total) * 100) : 0;

  return (
    <Page>
      <div className="page-head flex-between">
        <div>
          <h1>City Analytics 📊</h1>
          <p>Live overview of civic issues across Bengaluru.</p>
        </div>
        <Link to="/users" className="btn">👥 Manage Users</Link>
      </div>

      <div className="grid grid-4">
        <StatCard icon="📋" label="Total issues" value={stats.total} />
        <StatCard icon="⏳" label="Pending" value={stats.open} glow="rgba(251,191,36,0.15)" delay={0.08} />
        <StatCard icon="✅" label="Resolved" value={stats.resolved} glow="rgba(52,211,153,0.15)" delay={0.16} />
        <StatCard icon="📈" label="Resolution rate" value={`${resolutionRate}%`} glow="rgba(96,165,250,0.15)" delay={0.24} />
      </div>

      <div className="grid grid-2 mt">
        <GlassCard className="chart-card">
          <h3>Issues by category</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
              <XAxis dataKey="name" tick={{ fill: '#9aa5c4', fontSize: 11 }} interval={0} angle={-18} textAnchor="end" height={50} />
              <YAxis tick={{ fill: '#9aa5c4', fontSize: 11 }} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
              <Bar dataKey="count" fill="#ff9a3d" radius={[7, 7, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="chart-card" delay={0.1}>
          <h3>Status distribution</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={4} stroke="none">
                {statusData.map((s, i) => (
                  <Cell key={s.name} fill={PIE_COLORS[['Open', 'Acknowledged', 'In Progress', 'Resolved', 'Rejected'].indexOf(s.name)] || PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
            {statusData.map((s, i) => (
              <span key={s.name} className="chip">
                <span style={{ width: 8, height: 8, borderRadius: '50%', display: 'inline-block', background: PIE_COLORS[['Open', 'Acknowledged', 'In Progress', 'Resolved', 'Rejected'].indexOf(s.name)] || PIE_COLORS[i % PIE_COLORS.length] }} />
                {s.name} ({s.value})
              </span>
            ))}
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-2 mt">
        <GlassCard className="chart-card">
          <h3>Hotspot wards</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={wardData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
              <XAxis type="number" tick={{ fill: '#9aa5c4', fontSize: 11 }} allowDecimals={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#9aa5c4', fontSize: 11 }} width={100} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
              <Bar dataKey="count" fill="#2dd4bf" radius={[0, 7, 7, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="chart-card" delay={0.1}>
          <h3>Community</h3>
          <div className="kv"><span className="k">🧑‍🤝‍🧑 Citizens</span><span className="v">{stats.users.citizen || 0}</span></div>
          <div className="kv"><span className="k">🏛️ Officials</span><span className="v">{stats.users.official || 0}</span></div>
          <div className="kv"><span className="k">📊 Admins</span><span className="v">{stats.users.admin || 0}</span></div>
          <h3 style={{ marginTop: 22 }}>Latest reports</h3>
          {stats.recent.map((r) => (
            <Link key={r._id} to={`/issue/${r._id}`} className="kv" style={{ display: 'flex' }}>
              <span className="k" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '65%' }}>{r.title}</span>
              <span className="v"><StatusBadge status={r.status} /></span>
            </Link>
          ))}
        </GlassCard>
      </div>

      <h2 className="section-title">Recent activity <span className="sub">— open an issue to assign or update it</span></h2>
      <GlassCard className="table-wrap">
        <table>
          <thead>
            <tr><th>Issue</th><th>Ward</th><th>Reporter</th><th>Status</th><th>Age</th><th></th></tr>
          </thead>
          <tbody>
            {stats.recent.map((r) => (
              <tr key={r._id}>
                <td style={{ maxWidth: 340 }}>{r.title}</td>
                <td>{r.ward}</td>
                <td>{r.reporter?.name}</td>
                <td><StatusBadge status={r.status} /></td>
                <td className="muted">{timeAgo(r.createdAt)}</td>
                <td><Link to={`/issue/${r._id}`} className="btn btn-sm">Open</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>
    </Page>
  );
}
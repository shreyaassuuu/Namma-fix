import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext';
import { Page, StatCard, IssueCard, Spinner, Empty, toast } from '../components';

export default function Dashboard() {
  const { user } = useAuth();
  const [mine, setMine] = useState([]);
  const [city, setCity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [mineRes, cityRes] = await Promise.all([
          api.get('/issues/mine'),
          api.get('/issues')
        ]);
        setMine(mineRes.data.issues);
        setCity(cityRes.data.issues.slice(0, 3));
      } catch (err) {
        toast(errMsg(err), 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <Page><Spinner /></Page>;

  const open = mine.filter((i) => ['Open', 'Acknowledged', 'In Progress'].includes(i.status)).length;
  const resolved = mine.filter((i) => i.status === 'Resolved').length;
  const upvotes = mine.reduce((sum, i) => sum + (i.upvotes?.length || 0), 0);

  return (
    <Page>
      <div className="page-head flex-between">
        <div>
          <h1>Namaskara, {user.name.split(' ')[0]} 🙏</h1>
          <p>Your neighbourhood, your reports, your impact.</p>
        </div>
        <Link to="/report" className="btn btn-primary">📸 Report New Issue</Link>
      </div>

      <div className="grid grid-4">
        <StatCard icon="📋" label="Total reports" value={mine.length} delay={0} />
        <StatCard icon="⏳" label="Awaiting resolution" value={open} glow="rgba(251,191,36,0.15)" delay={0.08} />
        <StatCard icon="✅" label="Resolved" value={resolved} glow="rgba(52,211,153,0.15)" delay={0.16} />
        <StatCard icon="▲" label="Upvotes received" value={upvotes} glow="rgba(96,165,250,0.15)" delay={0.24} />
      </div>

      <h2 className="section-title">My reports <span className="sub">— click any card for the full timeline</span></h2>
      {mine.length === 0 ? (
        <Empty icon="🌱" title="You haven't reported anything yet" sub="Spot a pothole or a garbage blackspot? Report it and track the fix." />
      ) : (
        <div className="grid grid-3">
          {mine.map((issue, i) => <IssueCard key={issue._id} issue={issue} delay={Math.min(i * 0.05, 0.4)} />)}
        </div>
      )}

      <h2 className="section-title">Latest around the city</h2>
      <div className="grid grid-3">
        {city.map((issue, i) => <IssueCard key={issue._id} issue={issue} delay={i * 0.08} />)}
      </div>
    </Page>
  );
}
import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { Page, IssueCard, Spinner, Empty, toast } from '../components';
import { CATEGORIES, WARDS, STATUSES } from '../constants';

export default function Feed() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', category: '', ward: '', search: '' });

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
        const { data } = await api.get('/issues', { params });
        setIssues(data.issues);
      } catch (err) {
        toast(errMsg(err), 'error');
      } finally {
        setLoading(false);
      }
    }, filters.search ? 350 : 0);
    return () => clearTimeout(t);
  }, [filters]);

  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  return (
    <Page>
      <div className="page-head">
        <h1>City Issues 🌆</h1>
        <p>Every reported problem across Bengaluru — upvote the ones affecting you.</p>
      </div>

      <div className="filters glass">
        <input className="input search" placeholder="🔍 Search issues…" value={filters.search} onChange={set('search')} />
        <select className="input" value={filters.category} onChange={set('category')}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="input" value={filters.ward} onChange={set('ward')}>
          <option value="">All wards</option>
          {WARDS.map((w) => <option key={w}>{w}</option>)}
        </select>
        <select className="input" value={filters.status} onChange={set('status')}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {loading ? (
        <Spinner />
      ) : issues.length === 0 ? (
        <Empty icon="🔍" title="No issues match your filters" sub="Try clearing the filters or report a new issue." />
      ) : (
        <div className="grid grid-3">
          {issues.map((issue, i) => (
            <IssueCard key={issue._id} issue={issue} delay={Math.min(i * 0.05, 0.4)} />
          ))}
        </div>
      )}
    </Page>
  );
}
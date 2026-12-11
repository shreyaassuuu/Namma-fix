import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext';
import { Page, GlassCard, Modal, Spinner, toast } from '../components';
import { DEPARTMENTS, WARDS, timeAgo } from '../constants';

const EMPTY_FORM = { name: '', email: '', password: '', role: 'official', department: '', ward: '' };

export default function Users() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState('');

  const load = async () => {
    try {
      const { data } = await api.get('/users', { params: filter ? { role: filter } : {} });
      setUsers(data.users);
    } catch (err) {
      toast(errMsg(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [filter]);

  const create = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/users', form);
      toast(`${form.role === 'official' ? 'Official' : 'User'} account created`);
      setCreateOpen(false);
      setForm(EMPTY_FORM);
      load();
    } catch (err) {
      toast(errMsg(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (u) => {
    try {
      await api.patch(`/users/${u._id}`, { active: !u.active });
      toast(u.active ? `${u.name} deactivated` : `${u.name} reactivated`);
      load();
    } catch (err) {
      toast(errMsg(err), 'error');
    }
  };

  const changeDept = async (u, department) => {
    try {
      await api.patch(`/users/${u._id}`, { department });
      toast('Department updated');
      load();
    } catch (err) {
      toast(errMsg(err), 'error');
    }
  };

  if (loading) return <Page><Spinner /></Page>;

  return (
    <Page>
      <div className="page-head flex-between">
        <div>
          <h1>User Management 👥</h1>
          <p>Provision officials, manage roles and control access.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setCreateOpen(true)}>＋ Create User</button>
      </div>

      <div className="filters glass">
        {['', 'citizen', 'official', 'admin'].map((r) => (
          <button key={r || 'all'} className={`btn btn-sm ${filter === r ? 'btn-teal' : 'btn-ghost'}`} onClick={() => setFilter(r)}>
            {r ? r.charAt(0).toUpperCase() + r.slice(1) + 's' : 'All'}
          </button>
        ))}
      </div>

      <GlassCard className="table-wrap">
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th>Department</th><th>Joined</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td><b>{u.name}</b>{u._id === me.id && <span className="chip" style={{ marginLeft: 8 }}>you</span>}</td>
                <td className="muted">{u.email}</td>
                <td><span className="chip">{u.role}</span></td>
                <td>
                  {u.role === 'official' ? (
                    <select className="input" style={{ padding: '6px 10px', fontSize: '0.82rem', minWidth: 150 }}
                      value={u.department} onChange={(e) => changeDept(u, e.target.value)}>
                      {!DEPARTMENTS.includes(u.department) && <option value={u.department}>{u.department}</option>}
                      {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                    </select>
                  ) : (
                    <span className="muted">{u.ward || '—'}</span>
                  )}
                </td>
                <td className="muted">{timeAgo(u.createdAt)}</td>
                <td>
                  <span className={`badge ${u.active ? 'badge-resolved' : 'badge-rejected'}`}>
                    {u.active ? 'Active' : 'Disabled'}
                  </span>
                </td>
                <td>
                  {u._id !== me.id && (
                    <button className={`btn btn-sm ${u.active ? 'btn-danger' : ''}`} onClick={() => toggleActive(u)}>
                      {u.active ? 'Deactivate' : 'Activate'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create a user account">
        <form onSubmit={create}>
          <div className="field">
            <label>Full name</label>
            <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="field">
            <label>Email</label>
            <input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="field">
            <label>Temporary password</label>
            <input className="input" type="text" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <div className="grid grid-2">
            <div className="field">
              <label>Role</label>
              <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="official">Official</option>
                <option value="citizen">Citizen</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            {form.role === 'official' ? (
              <div className="field">
                <label>Department</label>
                <select className="input" required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                  <option value="">Select</option>
                  {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>
            ) : (
              <div className="field">
                <label>Ward (optional)</label>
                <select className="input" value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })}>
                  <option value="">Select</option>
                  {WARDS.map((w) => <option key={w}>{w}</option>)}
                </select>
              </div>
            )}
          </div>
          <div className="modal-actions">
            <button type="button" className="btn" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={busy}>{busy ? 'Creating…' : 'Create Account'}</button>
          </div>
        </form>
      </Modal>
    </Page>
  );
}
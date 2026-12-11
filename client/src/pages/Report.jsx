import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';
import { Page, GlassCard, toast } from '../components';
import { CATEGORIES, WARDS, CATEGORY_ICON } from '../constants';

export default function Report() {
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [form, setForm] = useState({ title: '', description: '', category: '', ward: '', landmark: '' });
  const [image, setImage] = useState('');
  const [location, setLocation] = useState(null);
  const [locBusy, setLocBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const pickImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast('Please choose an image under 2 MB', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    reader.readAsDataURL(file);
  };

  const getLocation = () => {
    if (!navigator.geolocation) {
      toast('Geolocation is not supported by this browser', 'error');
      return;
    }
    setLocBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocBusy(false);
        toast('Location captured 📍');
      },
      () => {
        setLocBusy(false);
        toast('Could not get location. You can still report with a landmark.', 'error');
      },
      { timeout: 8000 }
    );
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { data } = await api.post('/issues', { ...form, image, location });
      toast('Issue reported! The department has been notified.');
      navigate(`/issue/${data.issue._id}`);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page>
      <div className="page-head">
        <h1>Report an Issue 📸</h1>
        <p>Give officials everything they need to act — photo, ward, landmark and a clear description.</p>
      </div>

      <div className="detail-grid">
        <GlassCard className="detail-main">
          <form onSubmit={submit}>
            <div className="field">
              <label>Title</label>
              <input className="input" required maxLength={140} placeholder="e.g. Deep pothole near Sony World signal"
                value={form.title} onChange={set('title')} />
            </div>
            <div className="grid grid-2">
              <div className="field">
                <label>Category</label>
                <select className="input" required value={form.category} onChange={set('category')}>
                  <option value="">Select category</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_ICON[c]} {c}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Ward</label>
                <select className="input" required value={form.ward} onChange={set('ward')}>
                  <option value="">Select ward</option>
                  {WARDS.map((w) => <option key={w}>{w}</option>)}
                </select>
              </div>
            </div>
            <div className="field">
              <label>Landmark</label>
              <input className="input" placeholder="e.g. Opposite metro station exit, 80 Feet Road"
                value={form.landmark} onChange={set('landmark')} />
            </div>
            <div className="field">
              <label>Description</label>
              <textarea className="input" required maxLength={4000}
                placeholder="What is the problem? How long has it existed? Who is affected?"
                value={form.description} onChange={set('description')} />
            </div>

            <div className="field">
              <label>Photo (optional, max 2 MB)</label>
              <div className="photo-drop" onClick={() => fileRef.current?.click()}>
                {image ? '📷 Photo attached — click to change' : '📷 Click to attach a photo of the issue'}
              </div>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickImage} />
              {image && <img src={image} alt="Issue preview" className="photo-preview" />}
            </div>

            <div className="flex" style={{ marginBottom: 18 }}>
              <button type="button" className="btn btn-sm" onClick={getLocation} disabled={locBusy}>
                {locBusy ? 'Locating…' : location ? '📍 Location captured ✓' : '📍 Use my GPS location'}
              </button>
              {location && (
                <span className="muted" style={{ fontSize: '0.8rem' }}>
                  {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                </span>
              )}
            </div>

            {error && <p className="error-text">{error}</p>}
            <button className="btn btn-primary" disabled={busy}>
              {busy ? 'Submitting…' : '🚀 Submit Report'}
            </button>
          </form>
        </GlassCard>

        <div>
          <GlassCard className="side-card">
            <h3>Tips for a fast fix</h3>
            <div className="kv"><span className="k">📷</span><span className="v" style={{ fontWeight: 400, textAlign: 'left' }}>A clear photo speeds up verification.</span></div>
            <div className="kv"><span className="k">📍</span><span className="v" style={{ fontWeight: 400, textAlign: 'left' }}>An exact landmark beats a vague address.</span></div>
            <div className="kv"><span className="k">🗂️</span><span className="v" style={{ fontWeight: 400, textAlign: 'left' }}>The right category routes it to the right department.</span></div>
          </GlassCard>
          <GlassCard className="side-card">
            <h3>What happens next?</h3>
            <p className="muted" style={{ fontSize: '0.88rem', lineHeight: 1.7 }}>
              Your issue appears instantly in the city feed. The mapped department official acknowledges it,
              posts progress notes, and marks it resolved — you can follow every step on your dashboard.
            </p>
          </GlassCard>
        </div>
      </div>
    </Page>
  );
}
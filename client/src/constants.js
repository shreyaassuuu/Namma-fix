export const CATEGORIES = [
  'Roads & Potholes',
  'Garbage & Waste',
  'Water Supply',
  'Streetlights',
  'Lake & Environment',
  'Traffic & Parking',
  'Public Safety',
  'Other'
];

export const WARDS = [
  'Indiranagar', 'Koramangala', 'Whitefield', 'Jayanagar', 'Malleshwaram',
  'HSR Layout', 'Electronic City', 'Yelahanka', 'Rajajinagar', 'Marathahalli',
  'BTM Layout', 'Hebbal'
];

export const STATUSES = ['Open', 'Acknowledged', 'In Progress', 'Resolved', 'Rejected'];

export const DEPARTMENTS = [
  'BBMP Roads', 'BBMP Solid Waste', 'BWSSB', 'BBMP Electrical',
  'Environment Cell', 'Traffic Police', 'BBMP General'
];

export const CATEGORY_ICON = {
  'Roads & Potholes': '🛣️',
  'Garbage & Waste': '🗑️',
  'Water Supply': '🚰',
  'Streetlights': '💡',
  'Lake & Environment': '🌊',
  'Traffic & Parking': '🚦',
  'Public Safety': '⚠️',
  'Other': '📌'
};

export function timeAgo(date) {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export const homeFor = (role) =>
  role === 'admin' ? '/admin' : role === 'official' ? '/official' : '/dashboard';
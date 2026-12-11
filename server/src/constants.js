const CATEGORIES = [
  'Roads & Potholes',
  'Garbage & Waste',
  'Water Supply',
  'Streetlights',
  'Lake & Environment',
  'Traffic & Parking',
  'Public Safety',
  'Other'
];

const WARDS = [
  'Indiranagar', 'Koramangala', 'Whitefield', 'Jayanagar', 'Malleshwaram',
  'HSR Layout', 'Electronic City', 'Yelahanka', 'Rajajinagar', 'Marathahalli',
  'BTM Layout', 'Hebbal'
];

const STATUSES = ['Open', 'Acknowledged', 'In Progress', 'Resolved', 'Rejected'];

const CATEGORY_DEPARTMENT = {
  'Roads & Potholes': 'BBMP Roads',
  'Garbage & Waste': 'BBMP Solid Waste',
  'Water Supply': 'BWSSB',
  'Streetlights': 'BBMP Electrical',
  'Lake & Environment': 'Environment Cell',
  'Traffic & Parking': 'Traffic Police',
  'Public Safety': 'BBMP General',
  'Other': 'BBMP General'
};

module.exports = { CATEGORIES, WARDS, STATUSES, CATEGORY_DEPARTMENT };
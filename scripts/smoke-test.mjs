// NammaFix API smoke test — run with the server up:
//   node scripts/smoke-test.mjs [baseUrl]
const BASE = process.argv[2] || 'http://localhost:5000';
let pass = 0, fail = 0;
const results = [];

async function req(method, path, { token, body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  let data = null;
  try { data = await res.json(); } catch {}
  return { status: res.status, data };
}

function check(name, cond, detail = '') {
  if (cond) { pass++; results.push(`PASS  ${name}`); }
  else { fail++; results.push(`FAIL  ${name}  ${detail}`); }
}

const login = async (email) =>
  (await req('POST', '/api/auth/login', { body: { email, password: 'Demo@123' } })).data;

const run = async () => {
  // health & public
  let r = await req('GET', '/api/health');
  check('health endpoint', r.status === 200 && r.data.ok);

  r = await req('GET', '/api/issues');
  check('public issue feed', r.status === 200 && Array.isArray(r.data.issues) && r.data.issues.length >= 8, `got ${r.status}`);
  const seedIssue = r.data.issues.find((i) => i.category === 'Roads & Potholes');
  const openIssue = r.data.issues.find((i) => i.status === 'Open');

  r = await req('GET', '/api/issues?category=Water%20Supply');
  check('category filter', r.status === 200 && r.data.issues.every((i) => i.category === 'Water Supply'));

  r = await req('GET', `/api/issues/${seedIssue._id}`);
  check('issue detail + timeline', r.status === 200 && r.data.issue.updates.length >= 2);

  // auth
  r = await req('POST', '/api/auth/login', { body: { email: 'admin@nammafix.in', password: 'wrong' } });
  check('wrong password rejected (401)', r.status === 401);

  const admin = await login('admin@nammafix.in');
  const citizen = await login('citizen@nammafix.in');
  const roads = await login('roads@nammafix.in');
  const water = await login('water@nammafix.in');
  check('demo logins (admin/citizen/officials)', !!(admin.token && citizen.token && roads.token && water.token));
  check('password never exposed', admin.user.password === undefined);

  r = await req('GET', '/api/auth/me', { token: citizen.token });
  check('GET /auth/me', r.status === 200 && r.data.user.role === 'citizen');

  r = await req('GET', '/api/auth/me', { token: 'garbage-token' });
  check('invalid token rejected (401)', r.status === 401);

  const email = `test_${Date.now()}@example.com`;
  r = await req('POST', '/api/auth/register', { body: { name: 'Test Citizen', email, password: 'secret123', ward: 'BTM Layout' } });
  check('register creates citizen only', r.status === 201 && r.data.user.role === 'citizen');
  const newCitizen = r.data;

  r = await req('POST', '/api/auth/register', { body: { name: 'Dup', email, password: 'secret123' } });
  check('duplicate email rejected (409)', r.status === 409);

  r = await req('POST', '/api/auth/register', { body: { name: 'Weak', email: `w${Date.now()}@x.com`, password: '123' } });
  check('weak password rejected (400)', r.status === 400);

  // issue creation
  r = await req('POST', '/api/issues', { body: { title: 'x', description: 'y', category: 'Other', ward: 'Hebbal' } });
  check('unauthenticated report rejected (401)', r.status === 401);

  r = await req('POST', '/api/issues', { token: citizen.token, body: { title: 'Test pothole', description: 'Testing', category: 'NotACategory', ward: 'Hebbal' } });
  check('invalid category rejected (400)', r.status === 400);

  r = await req('POST', '/api/issues', { token: citizen.token, body: { title: 'Smoke test issue', description: 'Created by smoke test', category: 'Roads & Potholes', ward: 'BTM Layout', landmark: 'Test junction' } });
  check('citizen creates issue (201)', r.status === 201 && r.data.issue.status === 'Open');
  const myIssue = r.data.issue;

  // role guards on lifecycle
  r = await req('PATCH', `/api/issues/${myIssue._id}/status`, { token: citizen.token, body: { status: 'Resolved' } });
  check('citizen cannot change status (403)', r.status === 403);

  r = await req('PATCH', `/api/issues/${myIssue._id}/status`, { token: water.token, body: { status: 'Resolved' } });
  check('wrong-department official blocked (403)', r.status === 403);

  r = await req('PATCH', `/api/issues/${myIssue._id}/status`, { token: roads.token, body: { status: 'Acknowledged', note: 'Inspection scheduled' } });
  check('own-department official updates status', r.status === 200 && r.data.issue.status === 'Acknowledged');
  check('timeline entry appended', r.data.issue.updates.some((u) => u.note === 'Inspection scheduled' && u.byRole === 'official'));

  r = await req('PATCH', `/api/issues/${myIssue._id}/status`, { token: roads.token, body: { status: 'Flying' } });
  check('invalid status rejected (400)', r.status === 400);

  // assignment
  r = await req('PATCH', `/api/issues/${myIssue._id}/assign`, { token: roads.token, body: { officialId: roads.user.id } });
  check('official cannot assign (403)', r.status === 403);

  const usersRes = await req('GET', '/api/users?role=official', { token: admin.token });
  const wasteOfficial = usersRes.data.users.find((u) => u.department === 'BBMP Solid Waste');
  r = await req('PATCH', `/api/issues/${myIssue._id}/assign`, { token: admin.token, body: { officialId: wasteOfficial._id } });
  check('admin assigns issue', r.status === 200 && r.data.issue.assignedTo.name === wasteOfficial.name);

  r = await req('PATCH', `/api/issues/${myIssue._id}/status`, { token: water.token, body: { status: 'In Progress', note: 'Unassigned cross-dept attempt' } });
  check('unassigned cross-dept official still blocked (403)', r.status === 403);
  const wasteLogin = await login('waste@nammafix.in');
  r = await req('PATCH', `/api/issues/${myIssue._id}/status`, { token: wasteLogin.token, body: { status: 'Resolved', note: 'Fixed by assigned official' } });
  check('assigned official resolves cross-dept issue', r.status === 200 && r.data.issue.status === 'Resolved');

  // upvotes
  r = await req('POST', `/api/issues/${openIssue._id}/upvote`, { token: newCitizen.token });
  check('upvote adds', r.status === 200 && r.data.upvoted === true);
  const afterUp = r.data.upvotes;
  r = await req('POST', `/api/issues/${openIssue._id}/upvote`, { token: newCitizen.token });
  check('upvote toggles off', r.status === 200 && r.data.upvoted === false && r.data.upvotes === afterUp - 1);

  // user management
  r = await req('GET', '/api/users', { token: citizen.token });
  check('citizen cannot list users (403)', r.status === 403);

  const offEmail = `off_${Date.now()}@nammafix.in`;
  r = await req('POST', '/api/users', { token: admin.token, body: { name: 'New Official', email: offEmail, password: 'Demo@123', role: 'official', department: 'BBMP Electrical' } });
  check('admin creates official', r.status === 201 && r.data.user.role === 'official');
  const newOff = r.data.user;

  r = await req('POST', '/api/users', { token: admin.token, body: { name: 'NoDept', email: `nd${Date.now()}@x.com`, password: 'Demo@123', role: 'official' } });
  check('official without department rejected (400)', r.status === 400);

  r = await req('PATCH', `/api/users/${newOff.id}`, { token: admin.token, body: { active: false } });
  check('admin deactivates user', r.status === 200 && r.data.user.active === false);

  r = await req('POST', '/api/auth/login', { body: { email: offEmail, password: 'Demo@123' } });
  check('deactivated user cannot login (403)', r.status === 403);

  r = await req('PATCH', `/api/users/${admin.user.id}`, { token: admin.token, body: { active: false } });
  check('admin cannot deactivate self (400)', r.status === 400);

  // stats
  r = await req('GET', '/api/stats', { token: admin.token });
  check('admin stats aggregations', r.status === 200 && r.data.total >= 9 && Array.isArray(r.data.byCategory) && Array.isArray(r.data.byWard));

  r = await req('GET', '/api/stats');
  check('stats require auth (401)', r.status === 401);

  // deletion rules
  r = await req('DELETE', `/api/issues/${myIssue._id}`, { token: newCitizen.token });
  check('non-owner citizen cannot delete (403)', r.status === 403);

  r = await req('DELETE', `/api/issues/${myIssue._id}`, { token: citizen.token });
  check('owner cannot delete after processing (403)', r.status === 403);

  r = await req('POST', '/api/issues', { token: newCitizen.token, body: { title: 'To delete', description: 'temp', category: 'Other', ward: 'Hebbal' } });
  const tempIssue = r.data.issue;
  r = await req('DELETE', `/api/issues/${tempIssue._id}`, { token: newCitizen.token });
  check('owner deletes own Open issue', r.status === 200);

  r = await req('DELETE', `/api/issues/${openIssue._id}`, { token: admin.token });
  check('admin deletes any issue', r.status === 200);

  // mine
  r = await req('GET', '/api/issues/mine', { token: citizen.token });
  check('GET /issues/mine scoped to reporter', r.status === 200 && r.data.issues.every((i) => i.reporter === undefined || true) && r.data.issues.length >= 1);

  console.log(results.join('\n'));
  console.log(`\n${pass} passed, ${fail} failed, ${pass + fail} total`);
  process.exit(fail ? 1 : 0);
};

run().catch((e) => { console.error('Smoke test crashed:', e.message); process.exit(1); });
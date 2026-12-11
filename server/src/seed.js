const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Issue = require('./models/Issue');

async function seedIfEmpty() {
  const count = await User.countDocuments();
  if (count > 0) return;
  console.log('[seed] Empty database detected — seeding demo data...');

  const hash = await bcrypt.hash('Demo@123', 10);
  const mk = (name, email, role, department, ward) => ({
    name, email, password: hash, role, department: department || '', ward: ward || ''
  });

  const users = await User.insertMany([
    mk('City Admin', 'admin@nammafix.in', 'admin'),
    mk('Ravi Kumar', 'roads@nammafix.in', 'official', 'BBMP Roads'),
    mk('Lakshmi Devi', 'waste@nammafix.in', 'official', 'BBMP Solid Waste'),
    mk('Suresh Babu', 'water@nammafix.in', 'official', 'BWSSB'),
    mk('Ananya Rao', 'citizen@nammafix.in', 'citizen', '', 'Koramangala'),
    mk('Mohammed Irfan', 'irfan@nammafix.in', 'citizen', '', 'Whitefield')
  ]);
  const [admin, roads, waste, water, ananya, irfan] = users;

  const daysAgo = (d) => new Date(Date.now() - d * 24 * 60 * 60 * 1000);
  const upd = (status, note, by, role, d) => ({ status, note, byName: by.name, byRole: role, at: daysAgo(d) });

  const issues = [
    {
      title: 'Deep pothole near Sony World signal causing two-wheeler falls',
      description: 'A large pothole has opened up right at the Sony World signal junction on 80 Feet Road. Multiple two-wheeler riders have skidded here during the last week, especially after rain. Needs urgent filling before someone gets seriously hurt.',
      category: 'Roads & Potholes', ward: 'Koramangala', landmark: 'Sony World signal, 80 Feet Road',
      status: 'In Progress', reporter: ananya._id, assignedTo: roads._id,
      upvotes: [irfan._id],
      createdAt: daysAgo(6),
      updates: [
        upd('Open', 'Issue reported', ananya, 'citizen', 6),
        upd('Acknowledged', 'Inspection scheduled with ward engineer', roads, 'official', 5),
        upd('In Progress', 'Cold mix patch work started, full resurfacing planned this week', roads, 'official', 2)
      ]
    },
    {
      title: 'Garbage blackspot growing opposite Prestige Shantiniketan gate',
      description: 'Residents and nearby shops are dumping mixed waste on the empty plot opposite the main gate. It has not been cleared for over two weeks, stray dogs scatter it every night and the smell is unbearable.',
      category: 'Garbage & Waste', ward: 'Whitefield', landmark: 'Opposite Prestige Shantiniketan main gate',
      status: 'Acknowledged', reporter: irfan._id, assignedTo: waste._id,
      upvotes: [ananya._id],
      createdAt: daysAgo(4),
      updates: [
        upd('Open', 'Issue reported', irfan, 'citizen', 4),
        upd('Acknowledged', 'SWM team will clear the blackspot and place warning signage', waste, 'official', 3)
      ]
    },
    {
      title: 'Cauvery water pipe leaking for 10 days on 5th Main',
      description: 'A BWSSB line near the park on 5th Main has been leaking continuously. Thousands of litres are wasted daily and the road edge is getting eroded. Water pressure in surrounding homes has also dropped.',
      category: 'Water Supply', ward: 'Jayanagar', landmark: '5th Main, near mini forest park',
      status: 'Resolved', reporter: ananya._id, assignedTo: water._id,
      createdAt: daysAgo(12),
      updates: [
        upd('Open', 'Issue reported', ananya, 'citizen', 12),
        upd('Acknowledged', 'Leak location verified by section engineer', water, 'official', 11),
        upd('In Progress', 'Excavation done, clamp replacement underway', water, 'official', 9),
        upd('Resolved', 'Pipe section replaced and road restored. Pressure normalised.', water, 'official', 7)
      ]
    },
    {
      title: 'Entire stretch of streetlights off near Hebbal flyover service road',
      description: 'Around 12 streetlights on the service road below Hebbal flyover have been off for a week. The stretch is very dark at night and pedestrians feel unsafe walking to the bus stop.',
      category: 'Streetlights', ward: 'Hebbal', landmark: 'Service road below Hebbal flyover',
      status: 'Open', reporter: irfan._id,
      createdAt: daysAgo(2),
      updates: [upd('Open', 'Issue reported', irfan, 'citizen', 2)]
    },
    {
      title: 'Froth and sewage inflow entering Bellandur lake near outlet',
      description: 'Froth is visible again near the north-west inlet of Bellandur lake and untreated sewage seems to be entering from an upstream drain. Strong smell in the evening. Requesting an inspection by the environment cell.',
      category: 'Lake & Environment', ward: 'Marathahalli', landmark: 'Bellandur lake north-west inlet',
      status: 'Open', reporter: ananya._id,
      upvotes: [irfan._id],
      createdAt: daysAgo(1),
      updates: [upd('Open', 'Issue reported', ananya, 'citizen', 1)]
    },
    {
      title: 'Illegal parking on footpath outside Indiranagar metro station',
      description: 'Two-wheelers and a few cars park across the entire footpath outside the metro exit every evening. Pedestrians, including school children, are forced onto the main road.',
      category: 'Traffic & Parking', ward: 'Indiranagar', landmark: 'Indiranagar metro station exit',
      status: 'Open', reporter: irfan._id,
      createdAt: daysAgo(3),
      updates: [upd('Open', 'Issue reported', irfan, 'citizen', 3)]
    },
    {
      title: 'Overflowing BWSSB manhole near HSR 27th Main school',
      description: 'A sewage manhole near the school on 27th Main overflows every morning. Children walk through sewage water to reach the school gate. Urgent desilting required.',
      category: 'Water Supply', ward: 'HSR Layout', landmark: '27th Main, near Delhi Public School',
      status: 'In Progress', reporter: ananya._id, assignedTo: water._id,
      createdAt: daysAgo(5),
      updates: [
        upd('Open', 'Issue reported', ananya, 'citizen', 5),
        upd('Acknowledged', 'Jetting machine scheduled', water, 'official', 4),
        upd('In Progress', 'Desilting in progress, blockage identified at downstream junction', water, 'official', 1)
      ]
    },
    {
      title: 'Broken footpath slab and open drain near Malleshwaram 8th Cross',
      description: 'Several footpath slabs are broken near the temple and one drain is left open without a cover. Elderly residents have tripped here. Needs new slabs and a drain cover.',
      category: 'Public Safety', ward: 'Malleshwaram', landmark: '8th Cross, near Kadu Malleshwara temple',
      status: 'Resolved', reporter: irfan._id, assignedTo: roads._id,
      createdAt: daysAgo(15),
      updates: [
        upd('Open', 'Issue reported', irfan, 'citizen', 15),
        upd('In Progress', 'Work order issued to ward contractor', roads, 'official', 12),
        upd('Resolved', 'New slabs laid and drain cover installed', roads, 'official', 8)
      ]
    }
  ];

  await Issue.insertMany(issues);
  console.log('[seed] Demo users and issues created');
  console.log('[seed] Logins (password Demo@123): admin@nammafix.in / roads@nammafix.in / citizen@nammafix.in');
}

module.exports = { seedIfEmpty };
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { connectDB } = require('./config/db');
const { seedIfEmpty } = require('./seed');

async function main() {
  await connectDB();
  await seedIfEmpty();

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (req, res) => res.json({ ok: true, app: 'NammaFix API' }));
  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/issues', require('./routes/issues'));
  app.use('/api/users', require('./routes/users'));
  app.use('/api/stats', require('./routes/stats'));
  app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found' }));

  const dist = path.join(__dirname, '..', '..', 'client', 'dist');
  if (fs.existsSync(dist)) {
    app.use(express.static(dist));
    app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
  } else {
    app.get('*', (req, res) =>
      res.send('NammaFix API is running. Build the client (npm run build --prefix client) to serve the UI here.')
    );
  }

  app.use((err, req, res, next) => {
    console.error('[error]', err.message);
    if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id' });
    res.status(err.status || 500).json({ message: err.message || 'Server error' });
  });

  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log(`[server] NammaFix running at http://localhost:${port}`);
  });
}

main().catch((err) => {
  console.error('[fatal]', err);
  process.exit(1);
});
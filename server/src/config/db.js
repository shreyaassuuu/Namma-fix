const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nammafix';
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    console.log('[db] Connected to MongoDB at', uri);
    return 'external';
  } catch (err) {
    console.log('[db] MongoDB not reachable at', uri);
    console.log('[db] Starting in-memory MongoDB (demo mode). Data resets on restart.');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mem = await MongoMemoryServer.create();
    await mongoose.connect(mem.getUri('nammafix'));
    console.log('[db] In-memory MongoDB ready');
    return 'memory';
  }
}

module.exports = { connectDB };
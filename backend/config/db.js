const mongoose = require('mongoose');

let mongoMemoryServer = null;
let isInMemory = false;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smart_agriculture';
  const forceInMemory = process.env.USE_IN_MEMORY_DB === 'true';

  if (!forceInMemory) {
    try {
      console.log(`[DB] Attempting connection to MongoDB at: ${uri.replace(/\/\/.*@/, '//***@')}`);
      const isProd = process.env.NODE_ENV === 'production';
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: isProd ? 15000 : 3000,
        connectTimeoutMS: isProd ? 15000 : 3000
      });
      console.log(`[DB] Successfully connected to MongoDB: ${conn.connection.host}/${conn.connection.name}`);
      isInMemory = false;
      return conn;
    } catch (err) {
      console.warn(`[DB] Standard MongoDB connection failed (${err.message}).`);
    }
  }

  // Graceful fallback to MongoMemoryServer for development / sandbox / immediate local testing
  try {
    console.log('[DB] Initializing embedded in-memory MongoDB server for resilient zero-config operation...');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongoMemoryServer = await MongoMemoryServer.create();
    const memoryUri = mongoMemoryServer.getUri();
    const conn = await mongoose.connect(memoryUri);
    isInMemory = true;
    console.log(`[DB] Embedded in-memory MongoDB running at: ${memoryUri}`);
    return conn;
  } catch (memErr) {
    console.error('[DB] Critical: Failed to start embedded MongoDB:', memErr.message);
    throw memErr;
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongoMemoryServer) {
      await mongoMemoryServer.stop();
    }
    console.log('[DB] Disconnected from MongoDB.');
  } catch (err) {
    console.error('[DB] Error during MongoDB disconnect:', err.message);
  }
};

module.exports = {
  connectDB,
  disconnectDB,
  isInMemory: () => isInMemory
};

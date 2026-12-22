import mongoose from 'mongoose';
import dns from 'dns';

let dbConnected = false;

export async function connectDB() {
  const uri = (process.env.MONGO_URL || process.env.MONGODB_URI || '').trim();
  if (!uri || uri.includes('<username>')) {
    console.warn('[DB] MONGO_URL not configured. Running with local JSON store fallback.');
    dbConnected = false;
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    dbConnected = true;
    return true;
  }

  try {
    await mongoose.connect(uri, { dbName: 'onit_services' });
    dbConnected = true;
    console.log('[DB] Connected to MongoDB (onit_services).');
    return true;
  } catch (err) {
    if (err.message?.includes('querySrv') && uri.startsWith('mongodb+srv://')) {
      try {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        await mongoose.connect(uri, { dbName: 'onit_services' });
        dbConnected = true;
        console.log('[DB] Connected to MongoDB (onit_services) via public DNS.');
        return true;
      } catch (retryErr) {
        console.error('[DB] MongoDB connection failed, using local JSON fallback:', retryErr.message);
        dbConnected = false;
        return false;
      }
    }
    console.error('[DB] MongoDB connection failed, using local JSON fallback:', err.message);
    dbConnected = false;
    return false;
  }
}

export function isDbConnected() {
  return dbConnected && mongoose.connection.readyState === 1;
}

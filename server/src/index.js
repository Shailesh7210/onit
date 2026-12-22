import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, isDbConnected } from './config/db.js';
import { ensureSeeded } from './utils/store.js';
import authRoutes from './routes/auth.js';
import publicRoutes from './routes/public.js';
import bookingsRoutes from './routes/bookings.js';
import portalRoutes from './routes/portal.js';
import chatbotRoutes from './routes/chatbot.js';
import paymentsRoutes from './routes/payments.js';
import whatsappRoutes from './routes/whatsapp.js';
import uploadRoutes from './routes/upload.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL ? [process.env.CLIENT_URL, 'http://localhost:5173'] : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));

let initPromise = null;
async function ensureInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      await connectDB();
      await ensureSeeded();
    })();
  }
  return initPromise;
}

app.use(async (req, res, next) => {
  await ensureInitialized();
  next();
});

app.get('/api/v1/health', (req, res) => {
  res.json({
    ok: true,
    service: 'ONIT Services API',
    phase: 'Phase 2 Core Backend',
    database: isDbConnected() ? 'mongodb' : 'local-json-fallback',
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1', publicRoutes);
app.use('/api/v1/bookings', bookingsRoutes);
app.use('/api/v1', portalRoutes);
app.use('/api/v1/chatbot', chatbotRoutes);
app.use('/api/v1/payments', paymentsRoutes);
app.use('/api/v1/whatsapp', whatsappRoutes);
app.use('/api/v1/upload', uploadRoutes);

if (!process.env.VERCEL) {
  ensureInitialized().then(() => {
    app.listen(PORT, () => {
      console.log(`ONIT server running on http://localhost:${PORT}`);
    });
  });
}

export default app;

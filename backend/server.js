import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import chatRoutes from './routes/chat.js';

const app = express();
const port = Number(process.env.PORT) || 5000;
const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...(process.env.CLIENT_ORIGIN || '').split(',').map(origin => origin.trim()).filter(Boolean)
]);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error('This browser origin is not allowed by CORS.'));
  }
}));
app.use(express.json({ limit: '1mb' }));
app.get('/', (_req, res) => res.json({ name: 'AI-CHATBOT API', status: 'ok', health: '/api/health', chat: '/api/chat' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', database: process.env.MONGODB_URI ? 'configured' : 'missing' }));
app.use('/api/chat', chatRoutes);
app.use((err, _req, res, _next) => {
  console.error('Unhandled request error:', err.message);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Unexpected server error.' });
});

try {
  await connectDB(process.env.MONGODB_URI);
  app.listen(port, () => console.log(`AI-CHATBOT API listening on http://localhost:${port}`));
} catch (error) {
  console.error(`Startup failed: ${error.message}`);
  process.exit(1);
}

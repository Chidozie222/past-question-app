import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { errorHandler } from './middleware/error.middleware';
import { authRoutes } from './routes/auth.routes';
import { userRoutes } from './routes/user.routes';
import { courseRoutes } from './routes/course.routes';
import { paperRoutes } from './routes/paper.routes';
import { attemptRoutes } from './routes/attempt.routes';
import { progressRoutes } from './routes/progress.routes';
import { resourceRoutes } from './routes/resource.routes';
import { adminRoutes } from './routes/admin.routes';

const app = express();

// ─── Global Middleware ───────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Health check ────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Routes ──────────────────────────────────────────────────
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/courses', courseRoutes);
app.use('/papers', paperRoutes);
app.use('/attempts', attemptRoutes);
app.use('/progress', progressRoutes);
app.use('/resources', resourceRoutes);
app.use('/admin', adminRoutes);

// ─── 404 ─────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ─── Global error handler ────────────────────────────────────
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} [${process.env.NODE_ENV}]`);
});

export default app;

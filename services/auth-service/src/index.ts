import express from 'express';
import cors from 'cors';
import { authRouter } from './routes/auth';
import { userRouter } from './routes/user';
import { errorHandler } from './middleware/errorHandler';
import { observabilityMiddleware, renderPrometheusMetrics } from './observability';

const app = express();
const PORT = process.env.PORT || 4001;

app.use(cors());
app.use(express.json());
app.use(observabilityMiddleware);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'auth-service', timestamp: new Date().toISOString() });
});

app.get('/internal/metrics', (_req, res) => {
  res.type('text/plain; version=0.0.4; charset=utf-8').send(renderPrometheusMetrics());
});

// Routes
app.use('/auth', authRouter);
app.use('/users', userRouter);

// Error handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Auth Service running on port ${PORT}`);
});

export default app;

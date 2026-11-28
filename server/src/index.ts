import express from 'express';
import cors from 'cors';
import { onRequest } from 'firebase-functions/v2/https';
import { ENV } from './config/env';
import apiRoutes from './routes';
import { errorHandler } from './middlewares/error.middleware';

const app = express();

app.use(cors({
  origin: true,
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root route
app.get('/info', (req, res) => {
  res.json({
    name: 'Factory Waste Management API',
    version: '1.0.0',
    documentation: '/api/health',
    endpoints: [
      '/api/auth/register',
      '/api/auth/login',
      '/api/auth/me',
      '/api/companies',
      '/api/inventory',
      '/api/orders',
      '/api/analytics/metrics'
    ]
  });
});

// Mount API routes under both /api and root for hosting rewrites
app.use('/api', apiRoutes);
app.use('/', apiRoutes);

// Error handler
app.use(errorHandler);

// Export for Firebase Cloud Functions (v2)
export const api = onRequest({ cors: true, memory: '512MiB', timeoutSeconds: 60 }, app);

// Run standalone server when invoked locally
if (!process.env.FUNCTION_NAME && !process.env.K_SERVICE) {
  const PORT = ENV.PORT;
  app.listen(PORT, () => {
    console.log(`🚀 Factory Waste Management Server running on http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  });
}

export default app;

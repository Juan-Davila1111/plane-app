import express from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger';
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import responsableRoutes from './routes/responsableRoutes';
import temaRoutes from './routes/temaRoutes';
import reunionRoutes from './routes/reunionRoutes';
import importRoutes from './routes/importRoutes';
import { notFound, errorHandler } from './middlewares/errorMiddleware';
import { apiLimiter } from './middlewares/rateLimit';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(apiLimiter);

// Static files (frontend build)
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/responsables', responsableRoutes);
app.use('/api/temas', temaRoutes);
app.use('/api/reuniones', reunionRoutes);
app.use('/api/excel', importRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
  });
});

// SPA catch-all: serve index.html for any non-API route
app.get('/{*path}', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/api-docs')) {
    return next();
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use(notFound);
app.use(errorHandler);

export default app;

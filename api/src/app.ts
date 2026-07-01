import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
//import helmet from 'helmet';
import { config } from './config.js';
import { logger } from './utils/logger.js';

// Import routes
import { router as authRouter } from './routes/auth.routes.js';
import { router as userRouter } from './routes/user.routes.js';
import { router as healthRouter } from './routes/health.routes.js';
import { router as eventRouter } from './routes/event.routes.js';
import { router as eventAttendantRouter } from './routes/eventAttendant.routes.js';
import { router as activeEventParticipationRouter } from './routes/activeEventParticipation.routes.js';
import { router as notificationRouter } from './routes/notification.routes.js';

// Import middleware
import { errorHandler } from './middleware/error.middleware.js';

export const app: Application = express();

// Middleware
//app.use(helmet()); // Security headers
app.use(cors({
  origin: config.corsAllowedOrigins.length > 0 ? config.corsAllowedOrigins : true,
})); // Enable CORS
app.use(express.json({ limit: '10mb' })); // Parse JSON bodies
app.use(express.urlencoded({ extended: true, limit: '10mb' })); // Parse URL-encoded bodies

// Logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);
app.use('/api/health', healthRouter);
app.use('/api/events', eventRouter);
app.use('/api/event-attendants', eventAttendantRouter);
app.use('/api/active-event-participation', activeEventParticipationRouter);
app.use('/api/notifications', notificationRouter);

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// 404 handler
app.use((req: Request, res: Response, next: NextFunction) => {
  const error = new Error(`Route ${req.originalUrl} not found`);
  res.status(404).json({
    success: false,
    error: error.message
  });
});

// Error handling middleware
app.use(errorHandler);

// Global error handler
process.on('uncaughtException', (err: Error) => {
  logger.error('Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason: any) => {
  logger.error('Unhandled Rejection at:', reason);
  process.exit(1);
});

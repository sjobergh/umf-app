import express, { Router } from 'express';
import { logger } from '../utils/logger.js';

export const router: Router = express.Router();

// Health check endpoint
router.get('/', (req, res) => {
  logger.info('Health check endpoint accessed');
  res.status(200).json({ 
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

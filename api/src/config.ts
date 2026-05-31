import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'default_jwt_secret_key',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'default_jwt_refresh_secret_key',
  jwtExpirary: process.env.JWT_EXPIRARY || '15m',
  jwtRefreshExpirary: process.env.JWT_REFRESH_EXPIRARY || '7d',
  databasePath: process.env.DATABASE_PATH || 'data/sqlite.db',
};

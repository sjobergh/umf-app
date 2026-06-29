import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'default_jwt_secret_key',
  jwtExpirary: process.env.JWT_EXPIRARY || '15m',
  jwtRefreshExpiraryDays: Number(process.env.JWT_REFRESH_EXPIRARY) || 7,
  databasePath: process.env.UMF_DB_PATH || process.env.DATABASE_PATH || 'data/sqlite.db',
  corsAllowedOrigins: process.env.CORS_ALLOWED_ORIGINS?.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean) || [],
};

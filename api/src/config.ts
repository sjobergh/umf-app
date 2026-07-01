import path from 'node:path';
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
  uploadPath: process.env.UMF_UPLOAD_PATH || 'data/uploads',
  movieThumbnailUploadDir: process.env.UMF_MOVIE_THUMBNAIL_UPLOAD_DIR
    || path.join(process.env.UMF_UPLOAD_PATH || 'data/uploads', 'movie-thumbnails'),
  maxMovieThumbnailBytes: Number(process.env.UMF_MAX_MOVIE_THUMBNAIL_BYTES) || 2 * 1024 * 1024,
  corsAllowedOrigins: process.env.CORS_ALLOWED_ORIGINS?.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean) || [],
  vapidPublicKey: process.env.VAPID_PUBLIC_KEY || '',
  vapidPrivateKey: process.env.VAPID_PRIVATE_KEY || '',
  vapidSubject: process.env.VAPID_SUBJECT || 'mailto:admin@example.com',
};

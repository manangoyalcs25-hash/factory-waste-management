import dotenv from 'dotenv';
dotenv.config();

export const ENV = {
  PORT: process.env.PORT || 5000,
  DATABASE_URL: process.env.DATABASE_URL || 'file:./dev.db',
  JWT_SECRET: process.env.JWT_SECRET || 'factory-waste-management-super-secret-key-2026',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173'
};

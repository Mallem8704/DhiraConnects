// Database Connections Config
// File: dhiraconnect-server/src/config/db.ts

import { Pool } from 'pg';
import mongoose from 'mongoose';
import { createClient } from 'redis';
import dotenv from 'dotenv';

dotenv.config();

// 1. PostgreSQL Connection Pool
export const pgPool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:password123@localhost:5432/dhiraconnect'
});

// 2. Redis Client
export const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

redisClient.on('error', (err) => console.error('Redis Client Error', err));

// 3. Connect All Databases Resiliently
export async function connectDbs() {
  // PostgreSQL Check
  try {
    const client = await pgPool.connect();
    console.log('✓ PostgreSQL Connected Successfully');
    client.release();
  } catch (err: any) {
    console.warn('⚠ PostgreSQL Connection Failed. Verify docker-compose runs. Error:', err.message);
  }

  // MongoDB Connection
  const mongoUri = process.env.MONGO_URL || 'mongodb://root:password123@localhost:27017/dhiraconnect?authSource=admin';
  try {
    await mongoose.connect(mongoUri);
    console.log('✓ MongoDB Connected Successfully');
  } catch (err: any) {
    console.warn('⚠ MongoDB Connection Failed. Verify docker-compose runs. Error:', err.message);
  }

  // Redis Connection
  try {
    await redisClient.connect();
    console.log('✓ Redis Connected Successfully');
  } catch (err: any) {
    console.warn('⚠ Redis Connection Failed. Verify docker-compose runs. Error:', err.message);
  }
}

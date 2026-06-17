// DhiraConnect Express Backend Entry Point
// File: dhiraconnect-server/src/index.ts

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDbs } from './config/db';
import authRouter from './routes/auth';
import chatRouter from './routes/chats';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/chats', chatRouter);

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// Start Server and Databases
async function startServer() {
  await connectDbs();
  app.listen(PORT, () => {
    console.log(`🚀 DhiraConnect Server running on port ${PORT}`);
  });
}

startServer();
export default app;

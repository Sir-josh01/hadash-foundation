import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import connectDB from './config/database.js';
import authRoutes from './routes/authRoutes.js';
import outreachRoutes from './routes/outreachRoutes.js';
import volunteerRoutes from './routes/volunteerRoutes.js';
import pledgeRoutes from './routes/pledgeRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import auditRoutes from './routes/auditRoutes.js';
import healthRoutes from './routes/healthRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/outreaches', outreachRoutes);
app.use('/api/volunteers', volunteerRoutes);
app.use('/api/pledges', pledgeRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/audit-logs', auditRoutes);
app.use('/api/health', healthRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`✅ [SYNCED] Backend running on port ${PORT} & MongoDB connected`);
        });
    } catch (err) {
        console.error('❌ [SYNC FAILED] Database connection error:', err.message);
        process.exit(1);
    }
};

startServer();
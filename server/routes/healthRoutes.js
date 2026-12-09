import express from 'express';
import mongoose from 'mongoose';

const router = express.Router();

router.get('/', (req, res) => {
    const dbStates = {
        0: 'Disconnected',
        1: 'Connected',
        2: 'Connecting',
        3: 'Disconnecting'
    };

    const dbState = mongoose.connection.readyState;
    const isSynced = dbState === 1;

    res.status(isSynced ? 200 : 503).json({
        success: isSynced,
        backend: 'Online',
        database: dbStates[dbState] || 'Unknown',
        dbName: mongoose.connection.name || 'N/A',
        timestamp: new Date().toISOString()
    });
});

export default router;
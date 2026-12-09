import express from 'express';
import AuditLog from '../models/auditLog.js';
import protect, { superAdminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, superAdminOnly, async (req, res) => {
    try {
        const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
        res.json(logs);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

export default router;
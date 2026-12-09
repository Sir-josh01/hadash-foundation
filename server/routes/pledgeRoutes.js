import express from 'express';
import Pledge from '../models/pledge.js';
import protect from '../middleware/authMiddleware.js';
import { recordAudit } from '../middleware/auditLogger.js';
import superAdminOnly from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', async (req, res) => {
    try {
        let { donorName, amount } = req.body;
        if (!donorName || !amount) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        const cleanedAmount = String(amount).replace(/[^\d.,]/g, '').trim();

        const pledge = new Pledge({
            donorName: donorName.trim(),
            amount: cleanedAmount
        });

        await pledge.save();
        res.status(201).json({ success: true, message: 'Pledge notice received!' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.get('/', protect, async (req, res) => {
    try {
        const pledges = await Pledge.find().sort({ createdAt: -1 });
        res.json(pledges);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.put('/:id/status', protect, async (req, res) => {
    try {
        const { status } = req.body;
        const pledge = await Pledge.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!pledge) {
            return res.status(404).json({ success: false, message: 'Pledge not found' });
        }

        await recordAudit(req, 'UPDATE_PLEDGE_STATUS', `Updated pledge status for ${pledge.donorName} (${pledge.amount}) to ${status}`);

        res.json({ success: true, message: 'Status updated', pledge });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// Deleting priceledge for superAdmin only 
router.delete('/:id', protect, superAdminOnly, async (req, res) => {
    try {
        const pledge = await Pledge.findByIdAndDelete(req.params.id);
        if (!pledge) return res.status(404).json({ success: false, message: 'Pledge not found' });

        await recordAudit(req, 'DELETE_PLEDGE', `Deleted pledge from ${pledge.donorName} (₦${pledge.amount})`);
        res.json({ success: true, message: 'Pledge deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

export default router;
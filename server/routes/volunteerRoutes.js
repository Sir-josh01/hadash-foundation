import express from 'express';
import Volunteer from '../models/volunteers.js';
import protect from '../middleware/authMiddleware.js';
import { recordAudit } from '../middleware/auditLogger.js';

const router = express.Router();

router.post('/', async (req, res) => {
    try {
        const { fullName, phone, skillArea } = req.body;
        const volunteer = new Volunteer({ fullName, phone, skillArea });
        await volunteer.save();
        res.status(201).json({ success: true, message: 'Volunteer application submitted successfully!' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.get('/', protect, async (req, res) => {
    try {
        const volunteers = await Volunteer.find().sort({ createdAt: -1 });
        res.json(volunteers);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.put('/:id/status', protect, async (req, res) => {
    try {
        const { status } = req.body;
        const volunteer = await Volunteer.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!volunteer) {
            return res.status(404).json({ success: false, message: 'Volunteer not found' });
        }

        await recordAudit(req, 'UPDATE_VOLUNTEER_STATUS', `Changed status for volunteer ${volunteer.fullName} to ${status}`);

        res.json({ success: true, message: 'Status updated', volunteer });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

export default router;
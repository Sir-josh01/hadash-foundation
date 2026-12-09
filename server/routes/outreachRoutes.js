import express from 'express';
import Outreach from '../models/outreach.js';
import protect from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';
import { recordAudit } from '../middleware/auditLogger.js';

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const outreaches = await Outreach.find().sort({ eventDate: -1 });
        res.json(outreaches);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/', protect, upload.array('images', 5), async (req, res) => {
    try {
        const { title, schoolName, location, category, summary, story, studentsImpacted, eventDate } = req.body;
        const imageUrls = req.files ? req.files.map(file => file.path) : [];

        const newOutreach = new Outreach({
            title,
            schoolName,
            location,
            category,
            summary,
            story,
            studentsImpacted,
            eventDate,
            images: imageUrls
        });

        await newOutreach.save();
        await recordAudit(req, 'CREATE_OUTREACH', `Published outreach report: "${title}"`);

        res.status(201).json({ success: true, message: 'School visit report published!', data: newOutreach });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.delete('/:id', protect, async (req, res) => {
    try {
        const outreach = await Outreach.findByIdAndDelete(req.params.id);
        if (!outreach) {
            return res.status(404).json({ success: false, message: 'Outreach not found' });
        }

        await recordAudit(req, 'DELETE_OUTREACH', `Deleted outreach report: "${outreach.title}"`);

        res.json({ success: true, message: 'Outreach deleted successfully' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

export default router;
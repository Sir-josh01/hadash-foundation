import AuditLog from '../models/auditLog.js';

export const recordAudit = async (req, action, details) => {
    try {
        await AuditLog.create({
            adminEmail: req.admin ? req.admin.email : 'Unknown',
            action,
            details,
            ipAddress: req.ip || req.headers['x-forwarded-for']
        });
    } catch (err) {
        console.error('Failed to save audit log:', err);
    }
};
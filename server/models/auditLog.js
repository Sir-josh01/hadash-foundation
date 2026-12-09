import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
    adminEmail: { type: String, required: true },
    action: { type: String, required: true }, // e.g. 'DELETE_OUTREACH', 'VERIFY_PLEDGE'
    details: { type: String, required: true },
    ipAddress: { type: String }
}, { timestamps: true });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);
export default AuditLog;
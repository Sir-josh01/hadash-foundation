import mongoose from 'mongoose';

const volunteerSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    skillArea: { type: String, required: true },
    status: {
        type: String,
        enum: ['Pending', 'Contacted', 'Approved'],
        default: 'Pending'
    }
}, { timestamps: true });

const Volunteer = mongoose.model('Volunteer', volunteerSchema);
export default Volunteer;
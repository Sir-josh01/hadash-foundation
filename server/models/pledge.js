import mongoose from 'mongoose';

const pledgeSchema = new mongoose.Schema({
    donorName: { type: String, required: true },
    amount: { type: String, required: true },
    status: {
        type: String,
        enum: ['Pending', 'Verified'],
        default: 'Pending'
    }
}, { timestamps: true });

const Pledge = mongoose.model('Pledge', pledgeSchema);
export default Pledge;
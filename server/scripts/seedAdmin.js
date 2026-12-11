import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import Admin from '../models/admin.js';
import connectDB from '../config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Loads Hadash/.env regardless of where you run the command from
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const seedAdmin = async () => {
    try {
        await connectDB();
        await Admin.deleteMany();
        const admin = new Admin({
            email: 'admin@hadashempowerment.org',
            password: 'adminPassword123',
            role: 'SuperAdmin'
        });
        await admin.save();
        console.log('✅ SuperAdmin created successfully!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error seeding admin:', err);
        process.exit(1);
    }
};

seedAdmin();
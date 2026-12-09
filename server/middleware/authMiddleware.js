import jwt from 'jsonwebtoken';
import Admin from '../models/admin.js';

const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.admin = await Admin.findById(decoded.id).select('-password');

            if (!req.admin) {
                return res.status(401).json({ success: false, message: 'Not authorized, admin not found' });
            }

            next();
        } catch (error) {
            console.error('Token verification failed:', error.message);
            return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        return res.status(401).json({ success: false, message: 'Not authorized, no token' });
    }
};

export const superAdminOnly = (req, res, next) => {
    if (req.admin && req.admin.role === 'SuperAdmin') {
        next();
    } else {
        res.status(403).json({ success: false, message: 'Access denied: Super Admin privileges required.' });
    }
};

export default protect;
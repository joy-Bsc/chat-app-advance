import jwt from 'jsonwebtoken';

export default function (req, res, next) {
    try {
        const authHeader = req.headers['authorization'] || req.headers['Authorization'];
        if (!authHeader) {
            return res.status(401).json({ message: 'Authorization header missing' });
        }

        // Support 'Bearer <token>' or raw token
        const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;

        jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
            if (err) {
                return res.status(401).json({ message: 'Unauthorized' });
            }

            // Normalise to req.user.id to match controller expectations
            req.user = { id: decoded.userId || decoded.id || decoded.sub };
            next();
        });
    } catch (err) {
        console.error('Auth middleware error:', err);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import ApiError from '../utils/ApiError.js';

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            throw new ApiError(401, 'Authentication token missing');
        }

        const [scheme, token, extra] = authHeader.trim().split(/\s+/);

        if (scheme.toLowerCase() !== 'bearer' || !token || extra) {
            throw new ApiError(401, 'Invalid or missing authentication token');
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ['HS256']
        });

        const user = await User.findById(decoded.id);

        if (!user) {
            throw new ApiError(401, 'User not found');
        }

        req.user = {
            id: user._id,
            role: user.role,
            email: user.email,
            name: user.name
        };

        next();

    } catch (error) {
        if (error instanceof ApiError) {
            return next(error);
        }

        if (
            error.name === 'JsonWebTokenError' ||
            error.name === 'TokenExpiredError'
        ) {
            return next(new ApiError(401, 'Invalid or expired token'));
        }

        next(error);
    }
};

export default authMiddleware;

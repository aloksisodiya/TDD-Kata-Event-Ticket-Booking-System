import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import ApiError from '../utils/ApiError.js';

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (typeof authHeader !== 'string') {
            throw new ApiError(401, 'Authentication token missing');
        }

        const [, token] = authHeader.match(/^Bearer\s+(\S+)$/i) || [];

        if (!token) {
            throw new ApiError(401, 'Authentication token missing');
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await User.findById(decoded.id);

        if(!user){
            throw new ApiError(401,'User not found');
        }

        req.user = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role
        };

        next();
    } catch(error){
        if(error instanceof ApiError){
            return next(error);
        }

        if(error.name === "JsonWebTokenError" || error.name === 'TokenExpiredError'){
            return next(new ApiError(401,'Invalid or expired token'));
        }

        return next(error);
    }
};

export default authMiddleware;

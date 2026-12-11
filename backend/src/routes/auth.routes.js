import express from 'express';
import { body, validationResult } from 'express-validator';
import {getCurrentUser,login,register} from '../controller/auth.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import ApiError from '../utils/ApiError.js';

const router = express.Router();

const validateRequest = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return next(new ApiError(400, errors.array().map(error => error.msg).join(', ')));
    }

    next();
};

const emailValidation = body('email')
    .exists().withMessage('Email is required').bail()
    .isString().withMessage('Email must be a string').bail()
    .trim()
    .isEmail().withMessage('A valid email is required');

const passwordValidation = body('password')
    .exists().withMessage('Password is required').bail()
    .isString().withMessage('Password must be a string').bail()
    .notEmpty().withMessage('Password is required');

router.post(
    '/register',
    body('name')
        .exists().withMessage('Name is required').bail()
        .isString().withMessage('Name must be a string').bail()
        .trim()
        .notEmpty().withMessage('Name is required'),
    emailValidation,
    passwordValidation,
    validateRequest,
    register
);

router.post('/login', emailValidation, passwordValidation, validateRequest, login);
router.get('/me', authMiddleware, getCurrentUser);

export default router;
import express from 'express';
import {
    register,
    login,
    socialLogin,
    googleLogin,
    googleCallback,
    getMe,
    updateProfile,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

/**
 * Authentication Routes
 */

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/social-login', socialLogin);

// Google OAuth routes
router.get('/google', googleLogin);
router.get('/google/callback', googleCallback);

// Protected routes
router.get('/me', protect, getMe);
router.put('/update', protect, updateProfile);

export default router;

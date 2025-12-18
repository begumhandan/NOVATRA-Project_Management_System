import { Router } from 'express';
import { register, login, getProfile, updateProfile, forgotPassword, resetPassword } from '../controllers/auth.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';
import { verifyFirebaseToken } from '../middleware/firebaseAuth.middleware.js'; // Yeni eklenen

const router = Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

// Firebase Auth Route
// Frontend'den gelen Firebase ID Token ile giriş yapar, kullanıcıyı senkronize eder
router.post('/firebase', verifyFirebaseToken, (req, res) => {
    res.json({
        message: 'Firebase girişi başarılı',
        user: req.user
    });
});

// Protected routes
router.get('/me', authenticateToken, getProfile);
router.patch('/me', authenticateToken, updateProfile);

export default router;

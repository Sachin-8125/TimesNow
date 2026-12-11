import { Router } from 'express';
import {
    getCurrentUser,
    login,
    logout,
    refresh,
    register,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const authRoutes = Router();

authRoutes.post('/register', register);
authRoutes.post('/login', login);
authRoutes.post('/refresh', refresh);
authRoutes.post('/logout', logout);
authRoutes.get('/me', requireAuth, getCurrentUser);

export { authRoutes };

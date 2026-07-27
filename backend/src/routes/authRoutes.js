import express from 'express';
import { register, login, refresh, logout } from '../controllers/authController.js'; 
// Note: Adjust the import path above if your folders are structured differently

const router = express.Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user (with Zod validation)
 * @access  Public
 */
router.post('/register', register);

/**
 * @route   POST /api/auth/login
 * @desc    Log in an existing user
 * @access  Public
 */
router.post('/login', login);

router.post('/refresh', refresh);

router.post('/logout', logout);

export default router;

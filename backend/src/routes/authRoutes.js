import express from 'express';
import { register } from '../controllers/authController.js'; 
// Note: Adjust the import path above if your folders are structured differently

const router = express.Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user (with Zod validation)
 * @access  Public
 */
router.post('/register', register);

export default router;

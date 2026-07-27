import express from "express"; 
import prisma from "../config/prisma.js";
import { verifyToken, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get("/", async (req, res) => {
    const users = await prisma.user.findMany();
    res.json(users);
});

/**
 * @route   GET /api/users/profile
 * @desc    Get current logged-in user profile
 * @access  Protected (Requires valid Access Token)
 */
router.get('/profile', verifyToken, (req, res) => {
  // req.user contains the { id, role } injected by the middleware
  return res.status(200).json({
    success: true,
    message: 'Protected data accessed successfully',
    userId: req.user.id,
    role: req.user.role,
  });
});

/**
 * @route   GET /api/users/admin-dashboard
 * @desc    Get dashboard metrics (Admin only example)
 * @access  Protected (Requires Admin Role)
 */
router.get('/admin-dashboard', verifyToken, authorizeRoles('ADMIN'), (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Welcome to the admin dashboard panels.',
  });
});

export default router;
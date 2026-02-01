import express from 'express';
import {
  getAllUsers,
  getUserById,
  updateUserRole,
  deleteUser
} from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(authorize('admin'));

// Get all users
router.get('/users', getAllUsers);

// Get user by ID
router.get('/users/:userId', getUserById);

// Update user role
router.put('/users/:userId/role', updateUserRole);

// Delete user
router.delete('/users/:userId', deleteUser);

export default router;

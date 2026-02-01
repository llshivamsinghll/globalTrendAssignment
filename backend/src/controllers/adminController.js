import { db } from '../db.js';
import { users } from '../schema.js';
import { eq } from 'drizzle-orm';

// Get all users (Admin only)
export const getAllUsers = async (req, res) => {
  try {
    const allUsers = await db.select({
      userId: users.userId,
      username: users.username,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt
    })
      .from(users);

    res.status(200).json({
      count: allUsers.length,
      users: allUsers
    });
  } catch (err) {
    console.error('Get all users error:', err);
    res.status(500).json({ 
      error: 'Failed to get users',
      message: err.message 
    });
  }
};

// Get user by ID (Admin only)
export const getUserById = async (req, res) => {
  const id = parseInt(req.params.userId);

  if (isNaN(id)) {
    return res.status(400).json({ error: "Invalid user ID" });
  }

  try {
    const user = await db.select({
      userId: users.userId,
      username: users.username,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt
    })
      .from(users)
      .where(eq(users.userId, id))
      .limit(1);

    if (user.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({ user: user[0] });
  } catch (err) {
    console.error('Get user by ID error:', err);
    res.status(500).json({ 
      error: 'Failed to get user',
      message: err.message 
    });
  }
};

// Update user role (Admin only)
export const updateUserRole = async (req, res) => {
  const id = parseInt(req.params.userId);
  const { role } = req.body;

  if (isNaN(id)) {
    return res.status(400).json({ error: "Invalid user ID" });
  }

  if (!role || !['user', 'admin'].includes(role)) {
    return res.status(400).json({ 
      error: "Valid role is required (user or admin)" 
    });
  }

  try {
    // Prevent admin from changing their own role
    if (id === req.user.userId) {
      return res.status(403).json({ 
        error: "You cannot change your own role" 
      });
    }

    const updatedUser = await db.update(users)
      .set({ 
        role,
        updatedAt: new Date()
      })
      .where(eq(users.userId, id))
      .returning({
        userId: users.userId,
        username: users.username,
        email: users.email,
        role: users.role,
        updatedAt: users.updatedAt
      });

    if (updatedUser.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({
      message: 'User role updated successfully',
      user: updatedUser[0]
    });
  } catch (err) {
    console.error('Update user role error:', err);
    res.status(500).json({ 
      error: 'Failed to update user role',
      message: err.message 
    });
  }
};

// Delete user (Admin only)
export const deleteUser = async (req, res) => {
  const id = parseInt(req.params.userId);

  if (isNaN(id)) {
    return res.status(400).json({ error: "Invalid user ID" });
  }

  try {
    // Prevent admin from deleting themselves
    if (id === req.user.userId) {
      return res.status(403).json({ 
        error: "You cannot delete your own account" 
      });
    }

    const deletedUser = await db.delete(users)
      .where(eq(users.userId, id))
      .returning({
        userId: users.userId,
        username: users.username,
        email: users.email
      });

    if (deletedUser.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({
      message: 'User deleted successfully',
      user: deletedUser[0]
    });
  } catch (err) {
    console.error('Delete user error:', err);
    res.status(500).json({ 
      error: 'Failed to delete user',
      message: err.message 
    });
  }
};

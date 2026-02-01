import { db } from '../db.js';
import { users, refreshTokens } from '../schema.js';
import { eq } from 'drizzle-orm';
import { hashPassword, comparePassword } from '../utils/password.js';
import { generateAccessToken, generateRefreshToken, verifyToken, getTokenExpiration } from '../utils/jwt.js';

// Register new user
export const register = async (req, res) => {
  const { username, email, password, role = 'user' } = req.body;

  try {
    // Check if user already exists
    const existingUser = await db.select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingUser.length > 0) {
      return res.status(409).json({ 
        error: 'User with this email already exists' 
      });
    }

    // Check if username already exists
    const existingUsername = await db.select()
      .from(users)
      .where(eq(users.username, username))
      .limit(1);

    if (existingUsername.length > 0) {
      return res.status(409).json({ 
        error: 'Username already taken' 
      });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const newUser = await db.insert(users)
      .values({
        username,
        email,
        password: hashedPassword,
        role: role === 'admin' ? 'admin' : 'user', // Prevent unauthorized admin creation
      })
      .returning({
        userId: users.userId,
        username: users.username,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt
      });

    // Generate tokens
    const accessToken = generateAccessToken(newUser[0].userId, newUser[0].role);
    const refreshToken = generateRefreshToken(newUser[0].userId);

    // Store refresh token in database
    await db.insert(refreshTokens).values({
      userId: newUser[0].userId,
      token: refreshToken,
      expiresAt: getTokenExpiration(30)
    });

    res.status(201).json({
      message: 'User registered successfully',
      user: newUser[0],
      accessToken,
      refreshToken
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ 
      error: 'Registration failed',
      message: err.message 
    });
  }
};

// Login user
export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Find user by email
    const user = await db.select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (user.length === 0) {
      return res.status(401).json({ 
        error: 'Invalid credentials' 
      });
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user[0].password);

    if (!isPasswordValid) {
      return res.status(401).json({ 
        error: 'Invalid credentials' 
      });
    }

    // Generate tokens
    const accessToken = generateAccessToken(user[0].userId, user[0].role);
    const refreshToken = generateRefreshToken(user[0].userId);

    // Store refresh token in database
    await db.insert(refreshTokens).values({
      userId: user[0].userId,
      token: refreshToken,
      expiresAt: getTokenExpiration(30)
    });

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user[0];

    res.status(200).json({
      message: 'Login successful',
      user: userWithoutPassword,
      accessToken,
      refreshToken
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ 
      error: 'Login failed',
      message: err.message 
    });
  }
};

// Refresh access token
export const refreshAccessToken = async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({ 
      error: 'Refresh token is required' 
    });
  }

  try {
    // Verify refresh token
    const decoded = verifyToken(refreshToken);

    // Check if refresh token exists in database
    const tokenRecord = await db.select()
      .from(refreshTokens)
      .where(eq(refreshTokens.token, refreshToken))
      .limit(1);

    if (tokenRecord.length === 0) {
      return res.status(401).json({ 
        error: 'Invalid refresh token' 
      });
    }

    // Check if token is expired
    if (new Date(tokenRecord[0].expiresAt) < new Date()) {
      // Delete expired token
      await db.delete(refreshTokens)
        .where(eq(refreshTokens.token, refreshToken));

      return res.status(401).json({ 
        error: 'Refresh token expired' 
      });
    }

    // Get user details
    const user = await db.select()
      .from(users)
      .where(eq(users.userId, decoded.userId))
      .limit(1);

    if (user.length === 0) {
      return res.status(404).json({ 
        error: 'User not found' 
      });
    }

    // Generate new access token
    const newAccessToken = generateAccessToken(user[0].userId, user[0].role);

    res.status(200).json({
      message: 'Token refreshed successfully',
      accessToken: newAccessToken
    });
  } catch (err) {
    console.error('Token refresh error:', err);
    res.status(401).json({ 
      error: 'Token refresh failed',
      message: err.message 
    });
  }
};

// Logout user
export const logout = async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({ 
      error: 'Refresh token is required' 
    });
  }

  try {
    // Delete refresh token from database
    await db.delete(refreshTokens)
      .where(eq(refreshTokens.token, refreshToken));

    res.status(200).json({
      message: 'Logout successful'
    });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(500).json({ 
      error: 'Logout failed',
      message: err.message 
    });
  }
};

// Get current user profile
export const getProfile = async (req, res) => {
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
      .where(eq(users.userId, req.user.userId))
      .limit(1);

    if (user.length === 0) {
      return res.status(404).json({ 
        error: 'User not found' 
      });
    }

    res.status(200).json({
      user: user[0]
    });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ 
      error: 'Failed to get profile',
      message: err.message 
    });
  }
};

// Update user profile
export const updateProfile = async (req, res) => {
  const { username, email } = req.body;

  if (!username && !email) {
    return res.status(400).json({ 
      error: 'At least one field (username or email) is required' 
    });
  }

  try {
    const updateData = {
      updatedAt: new Date()
    };

    if (username) {
      // Check if username is already taken by another user
      const existingUsername = await db.select()
        .from(users)
        .where(eq(users.username, username))
        .limit(1);

      if (existingUsername.length > 0 && existingUsername[0].userId !== req.user.userId) {
        return res.status(409).json({ 
          error: 'Username already taken' 
        });
      }

      updateData.username = username;
    }

    if (email) {
      // Check if email is already taken by another user
      const existingEmail = await db.select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (existingEmail.length > 0 && existingEmail[0].userId !== req.user.userId) {
        return res.status(409).json({ 
          error: 'Email already taken' 
        });
      }

      updateData.email = email;
    }

    const updatedUser = await db.update(users)
      .set(updateData)
      .where(eq(users.userId, req.user.userId))
      .returning({
        userId: users.userId,
        username: users.username,
        email: users.email,
        role: users.role,
        updatedAt: users.updatedAt
      });

    res.status(200).json({
      message: 'Profile updated successfully',
      user: updatedUser[0]
    });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ 
      error: 'Failed to update profile',
      message: err.message 
    });
  }
};

// Change password
export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ 
      error: 'Current password and new password are required' 
    });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({ 
      error: 'New password must be at least 8 characters long' 
    });
  }

  try {
    // Get current user with password
    const user = await db.select()
      .from(users)
      .where(eq(users.userId, req.user.userId))
      .limit(1);

    if (user.length === 0) {
      return res.status(404).json({ 
        error: 'User not found' 
      });
    }

    // Verify current password
    const isPasswordValid = await comparePassword(currentPassword, user[0].password);

    if (!isPasswordValid) {
      return res.status(401).json({ 
        error: 'Current password is incorrect' 
      });
    }

    // Hash new password
    const hashedPassword = await hashPassword(newPassword);

    // Update password
    await db.update(users)
      .set({ 
        password: hashedPassword,
        updatedAt: new Date()
      })
      .where(eq(users.userId, req.user.userId));

    // Delete all refresh tokens for this user (force re-login on all devices)
    await db.delete(refreshTokens)
      .where(eq(refreshTokens.userId, req.user.userId));

    res.status(200).json({
      message: 'Password changed successfully. Please login again.'
    });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ 
      error: 'Failed to change password',
      message: err.message 
    });
  }
};

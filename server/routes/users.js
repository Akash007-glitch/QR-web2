import express from 'express';
import bcrypt from 'bcrypt';
import pool from '../config/database.js';
import { authenticate } from '../middleware/auth.js';
import { generateVerificationToken, getTokenExpiration } from '../utils/tokens.js';
import { sendVerificationEmail } from '../utils/email.js';

const router = express.Router();
const SALT_ROUNDS = 12;

// All routes require authentication
router.use(authenticate);

// ================================================
// GET /api/users/profile
// Get current user profile
// ================================================
router.get('/profile', async (req, res) => {
    const client = await pool.connect();

    try {
        const result = await client.query(
            `SELECT user_id, email, full_name, phone, subscription_plan, email_verified, created_at, last_login
       FROM users 
       WHERE user_id = $1`,
            [req.user.user_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const user = result.rows[0];

        res.json({
            success: true,
            user: {
                id: user.user_id,
                email: user.email,
                name: user.full_name,
                phone: user.phone,
                subscription_plan: user.subscription_plan,
                email_verified: user.email_verified,
                created_at: user.created_at,
                last_login: user.last_login
            }
        });

    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve profile'
        });
    } finally {
        client.release();
    }
});

// ================================================
// PUT /api/users/profile
// Update user profile (name, phone)
// ================================================
router.put('/profile', async (req, res) => {
    const client = await pool.connect();

    try {
        const { full_name, phone } = req.body;

        // Build update query dynamically based on provided fields
        const updates = [];
        const values = [];
        let paramCount = 1;

        if (full_name !== undefined) {
            updates.push(`full_name = $${paramCount}`);
            values.push(full_name);
            paramCount++;
        }

        if (phone !== undefined) {
            updates.push(`phone = $${paramCount}`);
            values.push(phone);
            paramCount++;
        }

        if (updates.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No fields to update'
            });
        }

        values.push(req.user.user_id);

        const result = await client.query(
            `UPDATE users 
       SET ${updates.join(', ')}
       WHERE user_id = $${paramCount}
       RETURNING user_id, email, full_name, phone, subscription_plan`,
            values
        );

        const user = result.rows[0];

        res.json({
            success: true,
            message: 'Profile updated successfully',
            user: {
                id: user.user_id,
                email: user.email,
                name: user.full_name,
                phone: user.phone,
                subscription_plan: user.subscription_plan
            }
        });

    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update profile'
        });
    } finally {
        client.release();
    }
});

// ================================================
// PUT /api/users/email
// Request email change (requires verification)
// ================================================
router.put('/email', async (req, res) => {
    const client = await pool.connect();

    try {
        const { newEmail } = req.body;

        if (!newEmail) {
            return res.status(400).json({
                success: false,
                message: 'New email is required'
            });
        }

        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(newEmail)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email format'
            });
        }

        // Check if email already exists
        const emailCheck = await client.query(
            'SELECT user_id FROM users WHERE email = $1 AND user_id != $2',
            [newEmail.toLowerCase(), req.user.user_id]
        );

        if (emailCheck.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Email already in use'
            });
        }

        // Get current user info
        const userResult = await client.query(
            'SELECT full_name FROM users WHERE user_id = $1',
            [req.user.user_id]
        );

        const user = userResult.rows[0];

        // Generate verification token for new email
        const verificationToken = generateVerificationToken();
        const tokenExpires = getTokenExpiration(process.env.EMAIL_VERIFY_TOKEN_EXPIRES || '24h');

        // Update email (set as unverified) and store verification token
        await client.query(
            `UPDATE users 
       SET email = $1, 
           email_verified = FALSE,
           verification_token = $2,
           verification_token_expires = $3
       WHERE user_id = $4`,
            [newEmail.toLowerCase(), verificationToken, tokenExpires, req.user.user_id]
        );

        // Send verification email to NEW email address
        await sendVerificationEmail(newEmail, user.full_name, verificationToken);

        res.json({
            success: true,
            message: 'Email updated. Please check your new email address to verify it.',
            newEmail: newEmail.toLowerCase()
        });

    } catch (error) {
        console.error('Email update error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update email'
        });
    } finally {
        client.release();
    }
});

// ================================================
// PUT /api/users/password
// Change password
// ================================================
router.put('/password', async (req, res) => {
    const client = await pool.connect();

    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Current password and new password are required'
            });
        }

        // Password strength validation
        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'New password must be at least 8 characters long'
            });
        }

        // Get current password hash
        const result = await client.query(
            'SELECT password_hash FROM users WHERE user_id = $1',
            [req.user.user_id]
        );

        const user = result.rows[0];

        // Verify current password
        const passwordMatch = await bcrypt.compare(currentPassword, user.password_hash);

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        // Hash new password
        const newPasswordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

        // Update password
        await client.query(
            'UPDATE users SET password_hash = $1 WHERE user_id = $2',
            [newPasswordHash, req.user.user_id]
        );

        // Invalidate all refresh tokens except current session (force re-login on other devices)
        await client.query(
            'DELETE FROM refresh_tokens WHERE user_id = $1',
            [req.user.user_id]
        );

        res.json({
            success: true,
            message: 'Password changed successfully. Please login again on other devices.'
        });

    } catch (error) {
        console.error('Password change error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to change password'
        });
    } finally {
        client.release();
    }
});

export default router;

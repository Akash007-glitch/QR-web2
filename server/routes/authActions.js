import express from 'express';
import bcrypt from 'bcrypt';
import pool from '../config/database.js';
import {
    generateAccessToken,
    generateRefreshToken,
    generatePasswordResetToken,
    getTokenExpiration
} from '../utils/tokens.js';
import { sendPasswordResetEmail } from '../utils/email.js';

const router = express.Router();

// ================================================
// POST /api/auth/refresh
// Refresh access token using refresh token
// ================================================
router.post('/refresh', async (req, res) => {
    const client = await pool.connect();

    try {
        const refreshToken = req.cookies.refresh_token;

        if (!refreshToken) {
            return res.status(401).json({
                success: false,
                message: 'Refresh token not found. Please login again.'
            });
        }

        // Find refresh token in database
        const result = await client.query(
            `SELECT rt.user_id, rt.expires_at, u.subscription_plan
       FROM refresh_tokens rt
       JOIN users u ON rt.user_id = u.user_id
       WHERE rt.token = $1`,
            [refreshToken]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid refresh token. Please login again.'
            });
        }

        const tokenData = result.rows[0];

        // Check if token expired
        if (new Date() > new Date(tokenData.expires_at)) {
            // Delete expired token
            await client.query('DELETE FROM refresh_tokens WHERE token = $1', [refreshToken]);

            return res.status(401).json({
                success: false,
                message: 'Refresh token expired. Please login again.',
                code: 'TOKEN_EXPIRED'
            });
        }

        // Generate new access token
        const newAccessToken = generateAccessToken(tokenData.user_id, tokenData.subscription_plan);

        // Rotate refresh token (optional but recommended)
        const newRefreshToken = generateRefreshToken();
        const newRefreshExpires = getTokenExpiration(process.env.JWT_REFRESH_EXPIRES_IN || '30d');

        // Delete old refresh token and create new one (rotation)
        await client.query('DELETE FROM refresh_tokens WHERE token = $1', [refreshToken]);
        await client.query(
            `INSERT INTO refresh_tokens (user_id, token, expires_at, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5)`,
            [tokenData.user_id, newRefreshToken, newRefreshExpires, req.ip, req.get('user-agent')]
        );

        // Set new refresh token cookie
        res.cookie('refresh_token', newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 30 * 24 * 60 * 60 * 1000
        });

        res.json({
            success: true,
            accessToken: newAccessToken
        });

    } catch (error) {
        console.error('Token refresh error:', error);
        res.status(500).json({
            success: false,
            message: 'Token refresh failed. Please login again.'
        });
    } finally {
        client.release();
    }
});

// ================================================
// POST /api/auth/logout
// Logout and invalidate refresh token
// ================================================
router.post('/logout', async (req, res) => {
    const client = await pool.connect();

    try {
        const refreshToken = req.cookies.refresh_token;

        if (refreshToken) {
            // Delete refresh token from database
            await client.query('DELETE FROM refresh_tokens WHERE token = $1', [refreshToken]);
        }

        // Clear refresh token cookie
        res.clearCookie('refresh_token');

        res.json({
            success: true,
            message: 'Logged out successfully'
        });

    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({
            success: false,
            message: 'Logout failed. Please try again.'
        });
    } finally {
        client.release();
    }
});

// ================================================
// POST /api/auth/forgot-password
// Request password reset email
// ================================================
router.post('/forgot-password', async (req, res) => {
    const client = await pool.connect();

    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }

        // Find user
        const result = await client.query(
            'SELECT user_id, email, full_name, email_verified FROM users WHERE email = $1',
            [email.toLowerCase()]
        );

        // Don't reveal if email exists for security
        if (result.rows.length === 0) {
            return res.json({
                success: true,
                message: 'If an account exists with this email, a password reset link has been sent.'
            });
        }

        const user = result.rows[0];

        // Only send reset email if email is verified
        if (!user.email_verified) {
            return res.json({
                success: true,
                message: 'If an account exists with this email, a password reset link has been sent.'
            });
        }

        // Generate reset token
        const resetToken = generatePasswordResetToken();
        const tokenExpires = getTokenExpiration(process.env.PASSWORD_RESET_TOKEN_EXPIRES || '1h');

        await client.query(
            `UPDATE users 
       SET password_reset_token = $1, password_reset_token_expires = $2
       WHERE user_id = $3`,
            [resetToken, tokenExpires, user.user_id]
        );

        // Send reset email
        await sendPasswordResetEmail(user.email, user.full_name, resetToken);

        res.json({
            success: true,
            message: 'If an account exists with this email, a password reset link has been sent.'
        });

    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to process password reset request. Please try again.'
        });
    } finally {
        client.release();
    }
});

// ================================================
// POST /api/auth/reset-password
// Reset password with token
// ================================================
router.post('/reset-password', async (req, res) => {
    const client = await pool.connect();

    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Token and new password are required'
            });
        }

        // Password strength validation
        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters long'
            });
        }

        // Find user with reset token
        const result = await client.query(
            `SELECT user_id, email, password_reset_token_expires 
       FROM users 
       WHERE password_reset_token = $1`,
            [token]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired reset token'
            });
        }

        const user = result.rows[0];

        // Check if token expired
        if (new Date() > new Date(user.password_reset_token_expires)) {
            return res.status(400).json({
                success: false,
                message: 'Reset token has expired. Please request a new one.',
                code: 'TOKEN_EXPIRED'
            });
        }

        // Hash new password
        const SALT_ROUNDS = 12;
        const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

        // Update password and clear reset token
        await client.query(
            `UPDATE users 
       SET password_hash = $1, 
           password_reset_token = NULL, 
           password_reset_token_expires = NULL
       WHERE user_id = $2`,
            [passwordHash, user.user_id]
        );

        // Invalidate all refresh tokens (force re-login on all devices)
        await client.query('DELETE FROM refresh_tokens WHERE user_id = $1', [user.user_id]);

        res.json({
            success: true,
            message: 'Password reset successfully. Please login with your new password.'
        });

    } catch (error) {
        console.error('Password reset error:', error);
        res.status(500).json({
            success: false,
            message: 'Password reset failed. Please try again.'
        });
    } finally {
        client.release();
    }
});

export default router;

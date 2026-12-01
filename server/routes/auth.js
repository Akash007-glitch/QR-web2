import express from 'express';
import bcrypt from 'bcrypt';
import pool from '../config/database.js';
import {
    generateAccessToken,
    generateRefreshToken,
    generateVerificationToken,
    generatePasswordResetToken,
    getTokenExpiration
} from '../utils/tokens.js';
import {
    sendVerificationEmail,
    sendPasswordResetEmail,
    sendWelcomeEmail
} from '../utils/email.js';

const router = express.Router();
const SALT_ROUNDS = 12;

// ================================================
// POST /api/auth/register
// Register new user with email verification
// ================================================
router.post('/register', async (req, res) => {
    const client = await pool.connect();

    try {
        const { email, password, full_name, phone } = req.body;

        // Validation
        if (!email || !password || !full_name) {
            return res.status(400).json({
                success: false,
                message: 'Email, password, and full name are required'
            });
        }

        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email format'
            });
        }

        // Password strength validation
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters long'
            });
        }

        // Check if user already exists
        const userCheck = await client.query(
            'SELECT user_id, email_verified FROM users WHERE email = $1',
            [email.toLowerCase()]
        );

        if (userCheck.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Email already registered. Please login or reset your password.'
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

        // Generate verification token
        const verificationToken = generateVerificationToken();
        const tokenExpires = getTokenExpiration(process.env.EMAIL_VERIFY_TOKEN_EXPIRES || '24h');

        // Create user
        const result = await client.query(
            `INSERT INTO users (email, password_hash, full_name, phone, email_verified, verification_token, verification_token_expires)
       VALUES ($1, $2, $3, $4, FALSE, $5, $6)
       RETURNING user_id, email, full_name`,
            [email.toLowerCase(), passwordHash, full_name, phone, verificationToken, tokenExpires]
        );

        const user = result.rows[0];

        // Send verification email
        await sendVerificationEmail(email, full_name, verificationToken);

        res.status(201).json({
            success: true,
            message: 'Registration successful! Please check your email to verify your account.',
            user: {
                id: user.user_id,
                email: user.email,
                name: user.full_name
            }
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Registration failed. Please try again later.'
        });
    } finally {
        client.release();
    }
});

// ================================================
// POST /api/auth/verify-email
// Verify email with token
// ================================================
router.post('/verify-email', async (req, res) => {
    const client = await pool.connect();

    try {
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: 'Verification token is required'
            });
        }

        // Find user with token
        const result = await client.query(
            `SELECT user_id, email, full_name, subscription_plan, verification_token_expires 
       FROM users 
       WHERE verification_token = $1`,
            [token]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid verification token'
            });
        }

        const user = result.rows[0];

        // Check if token expired
        if (new Date() > new Date(user.verification_token_expires)) {
            return res.status(400).json({
                success: false,
                message: 'Verification token has expired. Please request a new one.',
                code: 'TOKEN_EXPIRED'
            });
        }

        // Update user as verified
        await client.query(
            `UPDATE users 
       SET email_verified = TRUE, 
           verification_token = NULL, 
           verification_token_expires = NULL,
           last_login = CURRENT_TIMESTAMP
       WHERE user_id = $1`,
            [user.user_id]
        );

        // Generate tokens for auto-login
        const accessToken = generateAccessToken(user.user_id, user.subscription_plan);
        const refreshToken = generateRefreshToken();
        const refreshExpires = getTokenExpiration(process.env.JWT_REFRESH_EXPIRES_IN || '30d');

        // Store refresh token
        await client.query(
            `INSERT INTO refresh_tokens (user_id, token, expires_at, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5)`,
            [user.user_id, refreshToken, refreshExpires, req.ip, req.get('user-agent')]
        );

        // Send welcome email
        await sendWelcomeEmail(user.email, user.full_name);

        // Set refresh token as HTTP-only cookie
        res.cookie('refresh_token', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
        });

        res.json({
            success: true,
            message: 'Email verified successfully! Welcome aboard.',
            accessToken,
            user: {
                id: user.user_id,
                email: user.email,
                name: user.full_name,
                subscription_plan: user.subscription_plan
            }
        });

    } catch (error) {
        console.error('Email verification error:', error);
        res.status(500).json({
            success: false,
            message: 'Verification failed. Please try again.'
        });
    } finally {
        client.release();
    }
});

// ================================================
// POST /api/auth/resend-verification
// Resend verification email
// ================================================
router.post('/resend-verification', async (req, res) => {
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

        if (result.rows.length === 0) {
            // Don't reveal if email exists
            return res.json({
                success: true,
                message: 'If an account exists with this email, a verification link has been sent.'
            });
        }

        const user = result.rows[0];

        if (user.email_verified) {
            return res.status(400).json({
                success: false,
                message: 'Email is already verified. Please login.'
            });
        }

        // Generate new verification token
        const verificationToken = generateVerificationToken();
        const tokenExpires = getTokenExpiration(process.env.EMAIL_VERIFY_TOKEN_EXPIRES || '24h');

        await client.query(
            `UPDATE users 
       SET verification_token = $1, verification_token_expires = $2
       WHERE user_id = $3`,
            [verificationToken, tokenExpires, user.user_id]
        );

        // Send verification email
        await sendVerificationEmail(user.email, user.full_name, verificationToken);

        res.json({
            success: true,
            message: 'Verification email sent. Please check your inbox.'
        });

    } catch (error) {
        console.error('Resend verification error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to resend verification email. Please try again.'
        });
    } finally {
        client.release();
    }
});

// ================================================
// POST /api/auth/login
// Login with email and password
// ================================================
router.post('/login', async (req, res) => {
    const client = await pool.connect();

    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        // Find user
        const result = await client.query(
            `SELECT user_id, email, password_hash, full_name, phone, subscription_plan, email_verified 
       FROM users 
       WHERE email = $1`,
            [email.toLowerCase()]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const user = result.rows[0];

        // Check if email is verified
        if (!user.email_verified) {
            return res.status(403).json({
                success: false,
                message: 'Please verify your email before logging in. Check your inbox for the verification link.',
                code: 'EMAIL_NOT_VERIFIED'
            });
        }

        // Verify password
        const passwordMatch = await bcrypt.compare(password, user.password_hash);

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Generate tokens
        const accessToken = generateAccessToken(user.user_id, user.subscription_plan);
        const refreshToken = generateRefreshToken();
        const refreshExpires = getTokenExpiration(process.env.JWT_REFRESH_EXPIRES_IN || '30d');

        // Store refresh token
        await client.query(
            `INSERT INTO refresh_tokens (user_id, token, expires_at, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5)`,
            [user.user_id, refreshToken, refreshExpires, req.ip, req.get('user-agent')]
        );

        // Update last login
        await client.query(
            'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE user_id = $1',
            [user.user_id]
        );

        // Set refresh token as HTTP-only cookie
        res.cookie('refresh_token', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
        });

        res.json({
            success: true,
            message: 'Login successful',
            accessToken,
            user: {
                id: user.user_id,
                email: user.email,
                name: user.full_name,
                phone: user.phone,
                subscription_plan: user.subscription_plan
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed. Please try again.'
        });
    } finally {
        client.release();
    }
});

// Continue in next file due to length...
export default router;

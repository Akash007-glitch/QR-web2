import express from 'express';
import { adminAuth } from '../config/firebase-admin.js';
import pool from '../config/database.js';
import { generateAccessToken, generateRefreshToken } from '../utils/tokens.js';

const router = express.Router();

/**
 * @route   POST /api/auth/google
 * @desc    Authenticate user with Google OAuth (Firebase ID token)
 * @access  Public
 */
router.post('/google', async (req, res) => {
    try {
        const { idToken } = req.body;

        if (!idToken) {
            return res.status(400).json({
                success: false,
                message: 'Google ID token is required',
            });
        }

        // Verify the Firebase ID token
        let decodedToken;
        try {
            decodedToken = await adminAuth.verifyIdToken(idToken);
        } catch (error) {
            console.error('Firebase token verification failed:', error.message);
            return res.status(401).json({
                success: false,
                message: 'Invalid Google authentication token',
            });
        }

        const {
            uid: google_id,
            email,
            name,
            picture: profile_picture,
            email_verified,
        } = decodedToken;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email not provided by Google',
            });
        }

        // Check if user exists (by email or google_id)
        const existingUserQuery = `
      SELECT * FROM users
      WHERE email = $1 OR google_id = $2
      LIMIT 1
    `;
        const existingUserResult = await pool.query(existingUserQuery, [email, google_id]);

        let user;

        if (existingUserResult.rows.length > 0) {
            // User exists - update Google ID if needed
            user = existingUserResult.rows[0];

            // If user registered with email but now signing in with Google, link accounts
            if (!user.google_id) {
                const linkQuery = `
          UPDATE users
          SET google_id = $1,
              auth_provider = 'google',
              profile_picture = $2,
              email_verified = TRUE,
              updated_at = CURRENT_TIMESTAMP
          WHERE user_id = $3
          RETURNING *
        `;
                const linkResult = await pool.query(linkQuery, [google_id, profile_picture, user.user_id]);
                user = linkResult.rows[0];
            } else {
                // Update last login and profile picture
                const updateQuery = `
          UPDATE users
          SET last_login = CURRENT_TIMESTAMP,
              profile_picture = $1,
              updated_at = CURRENT_TIMESTAMP
          WHERE user_id = $2
          RETURNING *
        `;
                const updateResult = await pool.query(updateQuery, [profile_picture, user.user_id]);
                user = updateResult.rows[0];
            }
        } else {
            // New user - create account
            const createUserQuery = `
        INSERT INTO users (
          email,
          full_name,
          google_id,
          auth_provider,
          profile_picture,
          email_verified,
          subscription_plan
        ) VALUES ($1, $2, $3, 'google', $4, TRUE, 'free')
        RETURNING *
      `;
            const createResult = await pool.query(createUserQuery, [
                email,
                name || email.split('@')[0],
                google_id,
                profile_picture,
            ]);
            user = createResult.rows[0];
        }

        // Generate JWT tokens
        const accessToken = generateAccessToken(user.user_id, user.subscription_plan);
        const refreshToken = generateRefreshToken();

        // Store refresh token
        const storeTokenQuery = `
      INSERT INTO refresh_tokens (user_id, token, expires_at, ip_address, user_agent)
      VALUES ($1, $2, NOW() + INTERVAL '30 days', $3, $4)
    `;
        await pool.query(storeTokenQuery, [
            user.user_id,
            refreshToken,
            req.ip || req.connection.remoteAddress,
            req.get('user-agent') || 'unknown',
        ]);

        // Set refresh token as HTTP-only cookie
        res.cookie('refresh_token', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        });

        // Store access token in localStorage (frontend will handle this)
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('user', JSON.stringify({
            id: user.user_id,
            email: user.email,
            name: user.full_name,
            phone: user.phone,
            subscription_plan: user.subscription_plan,
            profile_picture: user.profile_picture,
        }));

        return res.status(200).json({
            success: true,
            message: 'Successfully authenticated with Google',
            accessToken,
            user: {
                id: user.user_id,
                email: user.email,
                name: user.full_name,
                phone: user.phone,
                subscription_plan: user.subscription_plan,
                profile_picture: user.profile_picture,
            },
        });
    } catch (error) {
        console.error('Google authentication error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error during Google authentication',
        });
    }
});

export default router;

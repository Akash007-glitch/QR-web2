import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '30d';

/**
 * Generate JWT access token with user_id and subscription_plan
 * @param {string} userId - User UUID
 * @param {string} subscriptionPlan - User subscription plan
 * @returns {string} JWT token
 */
export const generateAccessToken = (userId, subscriptionPlan) => {
    return jwt.sign(
        {
            user_id: userId,
            subscription_plan: subscriptionPlan
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
    );
};

/**
 * Generate refresh token (random string)
 * @returns {string} Random token
 */
export const generateRefreshToken = () => {
    return crypto.randomBytes(64).toString('hex');
};

/**
 * Generate email verification token
 * @returns {string} Random token
 */
export const generateVerificationToken = () => {
    return crypto.randomBytes(32).toString('hex');
};

/**
 * Generate password reset token
 * @returns {string} Random token
 */
export const generatePasswordResetToken = () => {
    return crypto.randomBytes(32).toString('hex');
};

/**
 * Verify JWT token
 * @param {string} token - JWT token
 * @returns {object} Decoded token payload
 */
export const verifyToken = (token) => {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        throw new Error('Invalid or expired token');
    }
};

/**
 * Calculate token expiration timestamp
 * @param {string} duration - Duration string (e.g., '24h', '7d')
 * @returns {Date} Expiration date
 */
export const getTokenExpiration = (duration) => {
    const ms = parseDuration(duration);
    return new Date(Date.now() + ms);
};

/**
 * Parse duration string to milliseconds
 * @param {string} duration - Duration string (e.g., '24h', '7d', '30d')
 * @returns {number} Milliseconds
 */
const parseDuration = (duration) => {
    const match = duration.match(/^(\d+)([smhd])$/);
    if (!match) throw new Error('Invalid duration format');

    const value = parseInt(match[1]);
    const unit = match[2];

    const multipliers = {
        s: 1000,
        m: 60 * 1000,
        h: 60 * 60 * 1000,
        d: 24 * 60 * 60 * 1000
    };

    return value * multipliers[unit];
};

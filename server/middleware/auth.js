import { verifyToken } from '../utils/tokens.js';

/**
 * Authentication middleware - verifies JWT token
 */
export const authenticate = async (req, res, next) => {
    try {
        // Get token from Authorization header or cookies
        let token = null;

        // Check Authorization header first
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.substring(7);
        }

        // If not in header, check cookies
        if (!token && req.cookies && req.cookies.access_token) {
            token = req.cookies.access_token;
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required. Please login.'
            });
        }

        // Verify token
        const decoded = verifyToken(token);

        // Attach user data to request
        req.user = {
            user_id: decoded.user_id,
            subscription_plan: decoded.subscription_plan
        };

        next();
    } catch (error) {
        console.error('Authentication error:', error.message);

        if (error.message === 'Invalid or expired token') {
            return res.status(401).json({
                success: false,
                message: 'Session expired. Please login again.',
                code: 'TOKEN_EXPIRED'
            });
        }

        return res.status(401).json({
            success: false,
            message: 'Invalid authentication token.'
        });
    }
};

/**
 * Optional authentication - attaches user if token exists, but doesn't require it
 */
export const optionalAuth = async (req, res, next) => {
    try {
        let token = null;

        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.substring(7);
        }

        if (!token && req.cookies && req.cookies.access_token) {
            token = req.cookies.access_token;
        }

        if (token) {
            try {
                const decoded = verifyToken(token);
                req.user = {
                    user_id: decoded.user_id,
                    subscription_plan: decoded.subscription_plan
                };
            } catch (error) {
                // Token invalid, but we don't throw error since auth is optional
                req.user = null;
            }
        }

        next();
    } catch (error) {
        next();
    }
};

/**
 * Subscription plan requirement middleware
 * @param {Array<string>} allowedPlans - Array of allowed subscription plans
 */
export const requirePlan = (allowedPlans) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required.'
            });
        }

        if (!allowedPlans.includes(req.user.subscription_plan)) {
            return res.status(403).json({
                success: false,
                message: `This feature requires a ${allowedPlans.join(' or ')} subscription plan.`,
                requiredPlans: allowedPlans,
                currentPlan: req.user.subscription_plan
            });
        }

        next();
    };
};

import { verifyAccessToken } from '../utils/tokens.js';

/**
 * Verifies the Bearer access token and attaches the decoded user claims to req.user.
 */
export function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization || '';
    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({
            message: 'Authorization token is required',
        });
    }

    try {
        const payload = verifyAccessToken(token);
        req.user = {
            id: payload.sub,
            sub: payload.sub,
            email: payload.email,
            name: payload.name,
        };
        return next();
    } catch (error) {
        return res.status(401).json({
            message: error.message || 'Invalid authorization token',
        });
    }
}

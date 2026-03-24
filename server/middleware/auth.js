const authService = require('../services/authService');
const AppError = require('../utils/AppError');

const verifyJWT = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new AppError('No token provided', 401));
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = authService.verifyToken(token);
        req.user = decoded;
        next();
    } catch (err) {
        return next(new AppError('Invalid or expired token', 401));
    }
}

module.exports = verifyJWT;
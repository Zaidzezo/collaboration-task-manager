const AppError = require('../utils/AppError');
const memberService = require('../services/memberService');

const checkGlobalRole = (role) => async (req, res, next) => {
    if (req.user.globalRole !== role) {
        throw new AppError('Access denied', 403);
    }

    next();
}

const checkProjectRole = (role) => async (req, res, next) => {
    const projectId = req.params.id;
    const userRole = await memberService.checkProjectRole(projectId, req.user.id);

    if (userRole !== role) {
        throw new AppError('Access denied', 403);
    }

    next();
}

module.exports = {
    checkGlobalRole,
    checkProjectRole
}
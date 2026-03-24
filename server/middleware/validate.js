const AppError = require('../utils/AppError');

const validateBody = (fields) => (req, res, next) => {
    fields.forEach((field) => {
        if (!req.body[field]) {
            throw new AppError(`${field} is required`, 400);
        }
    });

    next();
};

module.exports = validateBody;
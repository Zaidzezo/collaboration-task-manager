const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const register = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;
    const hashedPassword = await authService.hashPassword(password);
    const user = await User.create({ name, email, password: hashedPassword });
    const token = await authService.generateJWT(user._id);
    res.status(201).json({ success: true, token, user });
});

const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) throw new AppError('Invalid credentials', 401);

    const isMatch = await authService.comparePassword(password, user.password);
    if (!isMatch) throw new AppError('Invalid credentials', 401);

    const token = await authService.generateJWT(user._id);
    res.status(200).json({ success: true, token, user });
});

module.exports = { register, login };
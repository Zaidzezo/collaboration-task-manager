const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const verifyJWT = require('../middleware/auth');
const upload = require('../middleware/upload');
const validateBody = require('../middleware/validate');

// all routes require authentication
router.get('/profile', verifyJWT, userController.getProfile);
router.put('/profile', verifyJWT, userController.updateProfile);
router.put('/profile/avatar', verifyJWT, upload.single('avatar'), userController.updateAvatar);
router.put('/profile/cover', verifyJWT, upload.single('cover'), userController.updateCoverPhoto);
router.put('/profile/email', verifyJWT, validateBody(['newEmail', 'password']), userController.changeEmail);
router.put('/profile/password', verifyJWT, validateBody(['currentPassword', 'newPassword']), userController.changePassword);
router.delete('/profile', verifyJWT, validateBody(['password']), userController.deleteAccount);
router.delete('/profile/avatar', verifyJWT, userController.removeAvatar);
router.delete('/profile/cover', verifyJWT, userController.removeCoverPhoto);

module.exports = router;
const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const verifyJWT = require('../middleware/auth');

router.get('/', verifyJWT, notificationController.getNotifications);
router.get('/unread', verifyJWT, notificationController.getUnreadCount);
router.put('/:id/read', verifyJWT, notificationController.markAsRead);
router.put('/read-all', verifyJWT, notificationController.markAllAsRead);

module.exports = router;
const mongoose = require('mongoose');
const { Schema } = mongoose;

const notificationSchema = new Schema({
    // who receives the notification
    recipientId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // who triggered the notification
    senderId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // the message shown to the user
    message: {
        type: String,
        required: true
    },
    // what type of notification it is
    type: {
        type: String,
        enum: [
        'comment_deleted',
        'member_added',
        'member_removed',
        'task_requested',
        'task_accepted',
        'task_denied'
    ],
        required: true
    },
    // has the user read it?
    isRead: {
        type: Boolean,
        default: false
    },
    // optional reference to related document
    referenceId: {
        type: Schema.Types.ObjectId,
        default: null
    }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
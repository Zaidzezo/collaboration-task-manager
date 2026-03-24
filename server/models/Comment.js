const mongoose = require('mongoose');
const { Schema } = mongoose;

const commentSchema = new Schema ({
    content: {
        type: String,
        required: true,
        trim: true
    },
    taskId: {
        type: Schema.Types.ObjectId,
        ref: 'Task',
        required: true
    },
    authorId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {timestamps: true});

module.exports = mongoose.model('Comment', commentSchema);
const mongoose = require('mongoose');
const { Schema } = mongoose;

const projectMemberSchema = new Schema ({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    projectId: {
        type: Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    projectRole: {
        type: String,
        enum: ['member', 'manager'],
        default: 'member'
    }
}, {timestamps: true});

projectMemberSchema.index({userId: 1, projectId: 1}, {unique: true}); // to avoid duplicates of userId and projectId

module.exports = mongoose.model('ProjectMember', projectMemberSchema);
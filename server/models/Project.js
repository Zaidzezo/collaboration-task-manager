const mongoose = require('mongoose');
const { Schema } = mongoose;

const projectSchema = new Schema ({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: false,
        trim: true
    },
    createdBy: {
        type: Schema.Types.ObjectId, //reference to user model
        ref: 'User',
        required: true
    }
}, {timestamps: true});

module.exports = mongoose.model('Project', projectSchema);
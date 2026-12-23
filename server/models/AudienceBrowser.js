const mongoose = require('mongoose');

const audienceBrowserSchema = new mongoose.Schema({
    _id: {
        type: String,
        required: true
    },
    guest: {
        type: Boolean,
        default: false
    },
    viewer: {
        type: Boolean,
        default: false
    },
    ipHash: {
        type: String,
        index: true
    },
    userAgent: {
        type: String
    },
    requestCount: {
        type: Number,
        default: 0
    },
    isBot: {
        type: Boolean,
        default: false,
        index: true
    },
    lastSeenAt: {
        type: Date
    }
}, {
    timestamps: true
});

module.exports = mongoose.model(
    'AudienceBrowser',
    audienceBrowserSchema
);
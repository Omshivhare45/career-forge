const mongoose = require("mongoose");

const dailyCompletionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    dailyProblemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "DailyProblem",
        required: true
    },
    submissionId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    date: String,
    xp: Number,
    solvedAt: {
        type: Date,
        default: Date.now
    }
});

dailyCompletionSchema.index(
    { userId: 1, dailyProblemId: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "DailyCompletion", dailyCompletionSchema
);
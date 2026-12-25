const mongoose = require("mongoose");

const dailyProblemSchema = new mongoose.Schema({
    date: {
        type: String,
        required: true,
        unique: true
    },
    problemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Problem",
        required: true
    },
    cycle: { type: Number, default: 0, index: true },
    xp: {
        type: Number,
        default: 20
    }
}, { timestamps: true });

module.exports = mongoose.model(
    "DailyProblem", dailyProblemSchema
);
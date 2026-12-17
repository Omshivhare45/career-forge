require('dotenv').config();
const connectDB = require('../config/db');
const analyticsService = require('../services/analyticsService');

const run = async () => {
  try {
    await connectDB();
    const result = await analyticsService.backfillAnalytics();
    console.log(JSON.stringify(result));
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

run();

const router = require('express').Router();
const controller = require('../controllers/DP.controller');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
for (const action of ['today', 'history', 'streak', 'leaderboard']) {
  router.get('/' + action, async (req, res, next) => {
    res.set('Cache-Control', 'private, no-store');
    try {
      await require('../services/potd.service').recover(req.user._id);
      res.json({ success: true, data: await controller[action](req) });
    } catch (error) {
      if (error.status === 400) return res.status(400).json({ success: false, message: error.message });
      next(error);
    }
  });
}
module.exports = router;

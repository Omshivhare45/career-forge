const express = require('express');
const router = express.Router();
const terminal = require('../controllers/terminalController');
const { protect } = require('../middleware/auth');

router.get('/progress', protect, terminal.getProgress);
router.post('/execute', protect, terminal.execute);
router.post('/reset', protect, terminal.reset);
router.post('/task', protect, terminal.completeTask);

module.exports = router;

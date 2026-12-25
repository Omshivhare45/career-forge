const express = require('express');
const { run, submit, execute, judge, status, result, preview, history } = require('../controllers/codeController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/executions/:id', protect, result);
router.get('/sheet-history', protect, history);
router.post('/sheet-preview', protect, preview);
router.get('/status', protect, status);
router.post('/validate-reference', protect, require('../middleware/adminMiddleware').adminOnly, require('../controllers/codeController').reference);
router.post('/run', protect, run);
router.post('/execute', protect, execute);
router.post('/judge', protect, judge);
router.post('/submit', protect, submit);

module.exports = router;

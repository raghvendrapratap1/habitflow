const router = require('express').Router();
const { markComplete, getLogs, getStreaks, getWeeklyStats, getAllLogs } = require('../controllers/logController.js');
const { protect } = require('../middlewares/authMiddleware.js');

router.use(protect);
router.get('/', getAllLogs);
router.post('/:habitId/complete', markComplete);
router.get('/:habitId/logs', getLogs);
router.get('/:habitId/streaks', getStreaks);
router.get('/:habitId/weekly', getWeeklyStats);

module.exports = router;